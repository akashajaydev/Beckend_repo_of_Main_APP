import { validate } from 'super-easy-validator'
import { Request, Response, NextFunction } from 'express'

function getProducts(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			limit: 'optional|string|natural|max:100',
			page: 'optional|string|natural',
		}
		const { errors } = validate(rules, req.query)
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function getProduct(req: Request, res: Response, next: NextFunction) {
	try {
		const { errors } = validate({ id: 'string' }, req.params)
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

const validations = {
	getProducts,
	getProduct,
}

export default validations
