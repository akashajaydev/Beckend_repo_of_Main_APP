import { validate } from 'super-easy-validator'
import { Request, Response, NextFunction } from 'express'

function getOrders(req: Request, res: Response, next: NextFunction) {
	const rules = {
		limit: 'optional|string|natural|max:100',
		page: 'optional|string|natural',
	}
	const { errors } = validate(rules, req.query)
	if (errors) return res.status(400).json({ message: errors[0] })
	next()
}

function scheduleOrder(req: Request, res: Response, next: NextFunction) {
	const params = validate({ id: 'mongoid' }, req.params)
	if (params.errors) return res.status(400).json({ message: params.errors[0] })

	const body = validate({ schedule: 'date' }, req.body)
	if (body.errors) return res.status(400).json({ message: body.errors[0] })

	next()
}

function appointAdmin(req: Request, res: Response, next: NextFunction) {
	const params = validate({ id: 'mongoid' }, req.params)
	if (params.errors) return res.status(400).json({ message: params.errors[0] })

	const body = validate({
		admin: 'mongoid',
		comments: 'optional|string',
	}, req.body)
	if (body.errors) return res.status(400).json({ message: body.errors[0] })

	next()
}

function refundOrder(req: Request, res: Response, next: NextFunction) {
	const params = validate({ id: 'mongoid' }, req.params)
	if (params.errors) return res.status(400).json({ message: params.errors[0] })

	const body = validate({
		refundAmount: 'number|min:0',
		comments: 'optional|string',
	}, req.body)
	if (body.errors) return res.status(400).json({ message: body.errors[0] })

	next()
}

function completeOrder(req: Request, res: Response, next: NextFunction) {
	const params = validate({ id: 'mongoid' }, req.params)
	if (params.errors) return res.status(400).json({ message: params.errors[0] })

	const body = validate({
		finalComments: 'optional|string',
	}, req.body)
	if (body.errors) return res.status(400).json({ message: body.errors[0] })

	next()
}

export default {
	getOrders,
	scheduleOrder,
	appointAdmin,
	refundOrder,
	completeOrder,
}
