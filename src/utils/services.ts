import Stripe from 'stripe'
import helpers from './helpers'

import { Order } from '../api/orders/models'
import { Product } from '../api/products/models'
import { Admin } from '../api/admin/models'
import { Task } from '../api/tasks/models'
import { Availability } from '../api/availabilities/models'
import { Types } from 'mongoose'

interface UnavailablePayload {
	date: string
	start: string
	end: string
	order?: string
}

interface AvailablePayload {
	date: string
	start: string
	end: string
}

async function markUnavailable(payload: UnavailablePayload) {
	const { date, start, end, order } = payload

	let availability = await Availability.findById(date)

	if (!availability) {
		availability = await Availability.create({
			_id: date,
			date: new Date(date),
			timings: [],
		})
	}

	for (const slot of availability.timings) {
		if (slot.start >= start && slot.end <= end) {
			slot.unavailable = true
			if (order) {
				slot.order = new Types.ObjectId(order)
			}
		}
	}

	await availability.save()
	return availability
}

async function markAvailable(payload: AvailablePayload) {
	const { date, start, end } = payload

	const availability = await Availability.findById(date)
	if (!availability) return null

	for (const slot of availability.timings) {
		if (slot.start >= start && slot.end <= end) {
			slot.unavailable = false
			slot.order = undefined
		}
	}

	await availability.save()
	return availability
}


/* -------------------------------------------------------------------------- */
/*                               CREATE ORDER                                 */
/* -------------------------------------------------------------------------- */

async function createOrder(payload: any) {
	const {
		name,
		email,
		phone,
		country,
		timezone,
		product: productSlug,
		date,
		time,
		data,
		comments,
	} = payload

	// 1. Check duplicate order (email / phone)
	let existingOrder = await Order.findOne({
		'userDetails.email': email,
		'paymentStatus': { $in: ['pending', 'success'] },
	})

	if (existingOrder) {
		return {
			message: 'Order already exists',
			orderId: existingOrder._id,
			paymentLink: existingOrder.paymentLink,
		}
	}

	// 2. Fetch product & backup snapshot
	const product = await Product.findOne({ root: productSlug })
	if (!product) {
		throw new Error('product not found')
	}

	// 3. Create order (payment pending)
	const order = new Order({
		userDetails: { name, email, phone, country, timezone },
		product: product._id,
		date,
		time,
		data: {
			productSnapshot: product.toObject(),
			...data,
		},
		userComment: comments,
		amount: product.pricings.find(p => p.country === country)?.value,
		currency: country === 'IN' ? 'INR' : 'USD',
		paymentStatus: 'pending',
		status: 'payment-pending',
	})

	// 4. Stripe checkout
	const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

	const stripeProduct = await stripe.products.create({
		name: product.label,
	})

	const stripePrice = await stripe.prices.create({
		product: stripeProduct.id,
		unit_amount: order.amount * 100,
		currency: order.currency.toLowerCase(),
	})

	const session = await stripe.checkout.sessions.create({
		mode: 'payment',
		line_items: [{ price: stripePrice.id, quantity: 1 }],
		customer_email: email,
		metadata: { orderId: `${order._id}` },
		success_url: `${process.env.FRONTEND_URL}/success`,
		cancel_url: `${process.env.FRONTEND_URL}/failed`,
	})

	order.paymentLink = session.url!
	order.stripeCheckoutId = session.id
	await order.save()

	// 5. Notify super admin
	const superAdmin = await Admin.findOne({ role: 'super-admin' })
	if (superAdmin?.loggedinDevices?.[0]?.fcmToken) {
		await helpers.sendPushNotification(
			superAdmin.loggedinDevices[0].fcmToken,
			'New Order Created',
			`Order from ${name}`,
			{ orderId: order._id }
		)
	}

	if (superAdmin) {
		await helpers.sendGmail(
			superAdmin.email,
			'New Order Created',
			`New order created.\nOrder ID: ${order._id}`
		)
	}

	// 6. Notify user
	await helpers.sendGmail(
		email,
		'Order Created',
		`Your order has been created.\nOrder ID: ${order._id}\nPayment Link: ${order.paymentLink}`
	)

	return {
		message: 'Order created successfully',
		orderId: order._id,
		paymentLink: order.paymentLink,
	}
}

/* -------------------------------------------------------------------------- */
/*                           UPLOAD ORDER FILES                                */
/* -------------------------------------------------------------------------- */

async function uploadOrderFiles(orderId: string, files: Express.Multer.File[]) {
	const order = await Order.findById(orderId)
	if (!order) throw new Error('order not found')

	if (order.files?.length) {
		throw new Error('files already uploaded')
	}

	const createdAt = new Date(order.createdAt).getTime()
	if (Date.now() - createdAt > 15 * 60 * 1000) {
		throw new Error('file upload time expired')
	}

	const uploaded: string[] = []

	for (const file of files) {
		const path = `orders/${orderId}/${file.originalname}`
		await helpers.uploadFile(file, path)
		uploaded.push(helpers.getS3FileUrl(path))
	}

	order.files = uploaded
	await order.save()

	return {
		message: 'Files uploaded successfully',
	}
}

/* -------------------------------------------------------------------------- */
/*                            SCHEDULE ORDER                                   */
/* -------------------------------------------------------------------------- */

async function scheduleOrder(orderId: string, schedule: string) {
	const order = await Order.findById(orderId)
	if (!order) throw new Error('order not found')

	const date = schedule.split('T')[0]

	const availability = await Availability.findById(date)
	if (!availability) throw new Error('availability not found')

	const slot = availability.timings.find(
		t => !t.unavailable && `${date}T${t.start}` === schedule
	)

	if (!slot) {
		throw new Error('slot already reserved')
	}

	slot.unavailable = true
	slot.order = order._id
	await availability.save()

	order.finalSchedule = new Date(schedule)
	await order.save()

	await helpers.sendGmail(
		order.userDetails.email,
		'Appointment Scheduled',
		`Your appointment is scheduled at ${schedule}`
	)
}

/* -------------------------------------------------------------------------- */
/*                             APPOINT ADMIN                                   */
/* -------------------------------------------------------------------------- */

async function appointAdmin(orderId: string, adminId: string, comments?: string) {
	const order = await Order.findById(orderId)
	if (!order) throw new Error('order not found')

	if (order.paymentStatus !== 'success') {
		throw new Error('payment not completed')
	}

	const admin = await Admin.findById(adminId)
	if (!admin || admin.role === 'super-admin') {
		throw new Error('invalid admin')
	}

	const task = await Task.create({
		order: order._id,
		product: order.product,
		admin: admin._id,
		status: 'pending',
		userComment: comments,
	})

	order.task = task._id
	order.admin = admin._id
	order.status = 'task-assigned'
	order.taskAssignedAt = new Date()
	await order.save()

	if (admin.loggedinDevices?.[0]?.fcmToken) {
		await helpers.sendPushNotification(
			admin.loggedinDevices[0].fcmToken,
			'New Task Assigned',
			'You have a new task',
			{ taskId: task._id }
		)
	}

	await helpers.sendGmail(
		admin.email,
		'New Task Assigned',
		`Task assigned for order ${order._id}`
	)
}

/* -------------------------------------------------------------------------- */
/*                               REFUND ORDER                                  */
/* -------------------------------------------------------------------------- */

async function refundOrder(orderId: string, refundAmount: number, comments?: string) {
	const order = await Order.findById(orderId)
	if (!order) throw new Error('order not found')

	if (order.paymentStatus !== 'success') {
		throw new Error('order not refundable')
	}

	if (refundAmount > order.amount) {
		throw new Error('invalid refund amount')
	}

	const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

	const session = await stripe.checkout.sessions.retrieve(order.stripeCheckoutId)
	const paymentIntentId = session.payment_intent as string

	await stripe.refunds.create({
		payment_intent: paymentIntentId,
		amount: refundAmount * 100,
	})

	order.paymentStatus = 'refunded'
	order.status = 'payment-refunded'
	order.refundAmount = refundAmount
	order.paymentRefundedAt = new Date()
	order.adminComment = comments
	await order.save()

	await helpers.sendGmail(
		order.userDetails.email,
		'Payment Refunded',
		`Refund of ${refundAmount} processed successfully`
	)
}

/* -------------------------------------------------------------------------- */
/*                               COMPLETE ORDER                                */
/* -------------------------------------------------------------------------- */

async function completeOrder(orderId: string, finalComments?: string) {
	const order = await Order.findById(orderId)
	if (!order) throw new Error('order not found')

	if (order.status !== 'task-completed') {
		throw new Error('order not ready to complete')
	}

	order.status = 'order-completed'
	order.orderCompletedAt = new Date()
	order.adminComment = finalComments
	await order.save()

	await helpers.sendGmail(
		order.userDetails.email,
		'Order Completed',
		finalComments || 'Your order is completed successfully'
	)
}

/* -------------------------------------------------------------------------- */
/*                           STRIPE WEBHOOK                                    */
/* -------------------------------------------------------------------------- */

async function handleStripeWebhook(event: any) {
	if (!event?.data?.object?.id) return

	const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

	const session = await stripe.checkout.sessions.retrieve(
		event.data.object.id
	)

	const order = await Order.findOne({ stripeCheckoutId: session.id })
	if (!order) return

	if (session.payment_status === 'paid') {
		order.paymentStatus = 'success'
		order.status = 'payment-completed'
		order.paymentCompletedAt = new Date()
	} else {
		order.paymentStatus = 'failed'
		order.status = 'payment-failed'
		order.paymentFailedAt = new Date()
	}

	await order.save()
}

interface NotifyOtherAdminOptions {
	currentAdminId: string
	otherAdminId: string
	title: string
	message: string
	data?: Record<string, any>
}

async function notifyOtherAdmin(options: NotifyOtherAdminOptions) {
	try {
		const { currentAdminId, otherAdminId, title, message, data } = options

		// 🚫 do not notify self
		if (currentAdminId === otherAdminId) {
			return
		}

		const admin = await Admin.findById(otherAdminId)
		if (!admin) {
			return
		}

		// 📩 Email notification
		await helpers.sendGmail(
			admin.email,
			title,
			message
		)

		// 📱 Push notifications (ALL DEVICES)
		const tokens = new Set<string>()

		// case 1: direct fcmTokens array
		if (Array.isArray((admin as any).fcmTokens)) {
			for (const token of (admin as any).fcmTokens) {
				if (token) tokens.add(token)
			}
		}

		// case 2: loggedinDevices[].fcmToken
		if (Array.isArray((admin as any).loggedinDevices)) {
			for (const device of (admin as any).loggedinDevices) {
				if (device?.fcmToken) {
					tokens.add(device.fcmToken)
				}
			}
		}

		// send to all unique tokens
		for (const token of tokens) {
			await helpers.sendPushNotification(
				token,
				title,
				message,
				data ?? {}
			)
		}
	} catch (error) {
		console.log('notifyOtherAdmin error:', error)
	}
}


/* -------------------------------------------------------------------------- */

const services = {
	createOrder,
	uploadOrderFiles,
	scheduleOrder,
	appointAdmin,
	refundOrder,
	completeOrder,
	handleStripeWebhook,
	notifyOtherAdmin,
	markUnavailable,
	markAvailable,
}

export default services
