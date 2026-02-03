import { IOrder, Order } from '../orders/models'
import helpers from '../../utils/helpers'
import { IUser } from '../users/models'
import config from '../../utils/config'
import fs from 'fs'
import path from 'path'
import { Course } from '../courses/models'
import { Coupon, ICoupon } from '../coupons/models'
import { Enrollment } from '../enrollments/models'
import Stripe from 'stripe'

async function getCoursesTotal(courseIds: string[], user: IUser) {
  const enrollments = await Enrollment.find({course: {$in: courseIds}, user: user._id})
  courseIds = courseIds.filter(c => enrollments.every(e => `${e._id}` !== c))
	const courses = await Course.find({ _id: {$in: courseIds}, published: true })
  const total = +courses.reduce((sum, e) => sum + e.price, 0).toFixed(2)
	courseIds = courses.map(e => `${e._id}`)
  return {total, courseIds, courses}
}

async function checkCoupon(couponId: string, user: IUser, total: number) {
	const coupon = await Coupon.findOne({ _id: couponId, active: true })
	if (!coupon) {
		return { ok: false, message: 'Coupon not found', status: 404 }
	}
	if (coupon.limit && coupon.used === coupon.limit) {
		return { ok: false, message: 'Coupon not applicable', status: 410 }
	}
	if (coupon.expiry && coupon.expiry < new Date()) {
		return { ok: false, message: 'Coupon is expired', status: 410 }
	}
	if (coupon.minimumPurchase && total < coupon.minimumPurchase) {
		return { ok: false, message: 'Coupon not applicable', status: 403 }
	}
	const order = await Order.findOne({
		coupon: couponId,
		user: user._id,
		status: { $in: ['pending', 'completed'] }
	})
  if(order) {
    return { ok: false, message: 'Coupon is already used', status: 409 }
  }
	return { ok: true, message: 'Coupon is valid', status: 200, coupon }
}

function getDiscountDetails(total: number, coupon?: ICoupon) {
  let discount = 0
  let finalAmount = total
  if(!coupon) {
    return {total, discount, finalAmount}
  }
  if(coupon.discountType === 'fixed') {
    discount = coupon.discount
  } else {
    discount = total * coupon.discount / 100
  }
  if(coupon.maxDiscount && discount > coupon.maxDiscount) {
    discount = coupon.maxDiscount
  }
  if(discount > total) {
    discount = total
  }
  discount = +discount.toFixed(2)
  finalAmount = +(total - discount).toFixed(2)
  return {total, discount, finalAmount}
}

async function completePendingOrders() {
  try {
    const orders = await Order.find({status: 'pending'}).populate('user')
    for(const order of orders) {
      await completePendingOrder(order)
    }
  } catch (error) {
    console.log(error)
  }
}

async function completePendingOrder(order: IOrder) {
  try {
    await updatePendingStripeCheckoutSession(order, order.user as unknown as IUser)
  } catch (error) {
    console.log(error)
  }
}

async function updatePendingStripeCheckoutSession(
	order: IOrder,
	user: IUser
) {
  async function createEnrollments() {
    const enrollments: any[] = []
    for(const courseId of order.courses) {
      enrollments.push({
        course: courseId,
        order: order._id,
        user: user._id
      })
    }
    await Enrollment.insertMany(enrollments)
  }
	async function updateCoupon() {
		if(!order.coupon) return
		const coupon = await Coupon.findById(order.coupon)
		if(!coupon) return
		coupon.used++
		await coupon.save()
	}

  if(!order.stripeCheckoutSessionId) {
    order.status = 'completed'
    order.completedAt = new Date()
    await order.save()
    await createEnrollments()
		await updateCoupon()
    return
  }

	const stripeCheckoutSession: Stripe.Response<Stripe.Checkout.Session> = await config.stripe!.checkout.sessions.retrieve(order.stripeCheckoutSessionId)
	if (!stripeCheckoutSession || stripeCheckoutSession.status === 'open') {
		return
	}

	// payment failed
	if (stripeCheckoutSession.status === 'expired') {
		console.log(`Order ${order._id}: EXPIRED`)
		order.status = 'failed'
		order.failedAt = new Date()
		await order.save()
		const mailContents = await getPaymentFailedMailContents(user, order)
		helpers.sendGmail(user.email, 'Payment Failed on Xtraszone', undefined, mailContents)
		return
	}

	if (stripeCheckoutSession.status !== 'complete') {
		return
	}

	// payment captured
	console.log(`Order ${order._id}: COMPLETED`)
	order.status = 'completed'
	order.completedAt = new Date()
	const balanceTransaction = await fetchStripeBalanceTransaction(stripeCheckoutSession.id)
	if (!balanceTransaction) {
		return
	}

	if (balanceTransaction.cross_border_classification === 'export') {
		let stripeCommission = balanceTransaction.fee / 100 / balanceTransaction.exchange_rate!
		let stripeTax = balanceTransaction.fee_details[1].amount / 100 / balanceTransaction.exchange_rate!
		let receivedAmount = balanceTransaction.net / 100 / balanceTransaction.exchange_rate!
		order.stripeCommission = +stripeCommission.toFixed(2)
		order.stripeTax = +stripeTax.toFixed(2)
		order.receivedAmount = +receivedAmount.toFixed(2)
	}

	if (balanceTransaction.cross_border_classification === 'domestic') {
		let stripeCommission = balanceTransaction.fee / 100
		let stripeTax = balanceTransaction.fee_details[1].amount / 100
		let receivedAmount = balanceTransaction.net / 100
		order.stripeCommission = +stripeCommission.toFixed(2)
		order.stripeTax = +stripeTax.toFixed(2)
		order.receivedAmount = +receivedAmount.toFixed(2)
	}

	order.stripeMetaData = {
		balanceTransactionId: balanceTransaction.id,
		amount: balanceTransaction.amount,
		crossBorderClassification: balanceTransaction.cross_border_classification,
		currency: balanceTransaction.currency,
		exchangeRate: balanceTransaction.exchange_rate,
		fee: balanceTransaction.fee,
		feeDetails: balanceTransaction.fee_details,
		net: balanceTransaction.net
	}
	await order.save()
  await createEnrollments()
	await updateCoupon()

	const mailContents = await getPaymentConfirmationMailContents(user, order)
	helpers.sendGmail(user.email, 'Payment Confirmation at Xtraszone', undefined, mailContents)
}

interface BalanceTransaction {
	id: string
	object: 'balance_transaction'
	amount: number
	available_on: number
	created: number
	cross_border_classification: 'domestic' | 'export'
	currency: string
	description: null
	exchange_rate: number | null
	fee: number
	fee_details: [
		{
			amount: number
			application: null
			currency: string
			description: string
			type: 'stripe_fee'
		},
		{
			amount: number
			application: null
			currency: string
			description: string
			type: 'tax'
		}
	]
	net: number
	reporting_category: 'charge'
	source: string
	status: 'available' | 'pending'
	type: 'charge'
}

async function fetchStripeBalanceTransaction(checkoutId: string) {
	try {
		const stripe = config.stripe!
		const checkout = await stripe.checkout.sessions.retrieve(checkoutId)
		const paymentIntent = await stripe.paymentIntents.retrieve(checkout.payment_intent as string)
		const charge = await stripe.charges.retrieve(paymentIntent.latest_charge as string)
		const balanceTransaction = await stripe.balanceTransactions.retrieve(charge.balance_transaction as string)
		return balanceTransaction as unknown as BalanceTransaction
	} catch (error) {
		console.log(error)
	}
}

async function getPaymentFailedMailContents(user: IUser, order: IOrder) {
	const filePath = path.join(__dirname, 'templates/payment-fail.html')
	let mailContents = await fs.promises.readFile(filePath, 'utf8')
	const data: Record<string, string | number> = {
		name: user.name,
		amount: helpers.getFormattedCurrency(order.finalAmount),
		orderId: `${order._id}`
	}
	for (const key in data) {
		mailContents = mailContents.replace(RegExp(`{{${key}}}`, 'g'), `${data[key]}`)
	}
	return mailContents
}

async function getPaymentConfirmationMailContents(user: IUser, order: IOrder) {
	const filePath = path.join(__dirname, 'templates/payment-success.html')
	let mailContents = await fs.promises.readFile(filePath, 'utf8')
	const data: Record<string, string> = {
		name: user.name,
		amount: helpers.getFormattedCurrency(order.finalAmount),
		orderId: `${order._id}`
	}
	for (const key in data) {
		mailContents = mailContents.replace(RegExp(`{{${key}}}`, 'g'), `${data[key]}`)
	}
	return mailContents
}


const services = {
  getCoursesTotal,
  checkCoupon,
  getDiscountDetails,
  completePendingOrders,
  completePendingOrder,
  updatePendingStripeCheckoutSession
}

export default services