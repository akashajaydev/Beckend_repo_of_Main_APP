import { Request, Response } from 'express'
import services from '../../utils/services'

async function createOrder(req: Request, res: Response) {
	const result = await services.createOrder(req.body)
	res.status(201).json(result)
}

async function uploadFiles(req: Request, res: Response) {
	const result = await services.uploadOrderFiles(req.params.id, req.files as any[])
	res.json(result)
}

async function paymentWebhook(req: Request, res: Response) {
	await services.handleStripeWebhook(req.body)
	res.json({ message: 'done' })
}

export default {
	createOrder,
	uploadFiles,
	paymentWebhook,
}
