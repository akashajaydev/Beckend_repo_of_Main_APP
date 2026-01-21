import { validate } from 'super-easy-validator'
import { Request, Response, NextFunction } from 'express'

function createOrder(req: Request, res: Response, next: NextFunction) {
	const rules = {
		name: 'name',
		email: 'email',
		phone: 'phone',
		country: 'string',
		timezone: 'number',
		product: 'string',
		date: 'dateonly',
		time: 'optional|time',
		data: 'optional|object',
		comments: 'optional|string',
	}
	const { errors } = validate(rules, req.body)
	if (errors) return res.status(400).json({ message: errors[0] })
	next()
}

function uploadFiles(req: Request, res: Response, next: NextFunction) {
	const { errors } = validate({ id: 'mongoid' }, req.params)
	if (errors) return res.status(400).json({ message: errors[0] })
	next()
}

export default {
	createOrder,
	uploadFiles,
}
