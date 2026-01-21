import { Request, Response } from 'express'
import { Order } from '../models'
import services from '../../../utils/services'

async function getOrders(req: Request, res: Response) {
	const limit = Math.min(Number(req.query.limit) || 10, 100)
	const page = Number(req.query.page) || 1

	const orders = await Order.find()
		.sort({ createdAt: -1 })
		.skip((page - 1) * limit)
		.limit(limit)

	const count = await Order.countDocuments()
	res.json({ orders, count })
}

async function scheduleOrder(req: Request, res: Response) {
	await services.scheduleOrder(req.params.id, req.body.schedule)
	res.json({ message: 'Appointment scheduled successfully' })
}

async function appointAdmin(req: Request, res: Response) {
	await services.appointAdmin(
		req.params.id,
		req.body.admin,
		req.body.comments
	)
	res.json({ message: 'Admin appoint successfully' })
}

async function refundOrder(req: Request, res: Response) {
	await services.refundOrder(
		req.params.id,
		req.body.refundAmount,
		req.body.comments
	)
	res.json({ message: 'Payment refunded successfully' })
}

async function completeOrder(req: Request, res: Response) {
	await services.completeOrder(
		req.params.id,
		req.body.finalComments
	)
	res.json({ message: 'Order completed successfully' })
}

export default {
	getOrders,
	scheduleOrder,
	appointAdmin,
	refundOrder,
	completeOrder,
}
