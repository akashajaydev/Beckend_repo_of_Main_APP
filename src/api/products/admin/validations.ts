import { validate } from 'super-easy-validator'
import { Request, Response, NextFunction } from 'express'

const pricingRules = [
	{
		country: 'string',
		value: 'number|positive',
	},
]

function createProduct(req: Request, res: Response, next: NextFunction) {
	const rules = {
		_id: 'string',
		label: 'string|min:2',
		parent: 'string',
		root: 'string',
		minimumDelayInDays: 'optional|natural',
		pricings: pricingRules,
	}

	const { errors } = validate(rules, req.body)
	if (errors) return res.status(400).json({ message: errors[0] })
	next()
}

function updateProduct(req: Request, res: Response, next: NextFunction) {
	const params = validate({ id: 'string' }, req.params)
	if (params.errors) return res.status(400).json({ message: params.errors[0] })

	const rules = {
		label: 'optional|string|min:2',
		parent: 'optional|string',
		root: 'optional|string',
		minimumDelayInDays: 'optional|natural',
		pricings: 'optional|array',
	}

	const { errors } = validate(rules, req.body)
	if (errors) return res.status(400).json({ message: errors[0] })
	next()
}

function deleteProduct(req: Request, res: Response, next: NextFunction) {
	const { errors } = validate({ id: 'string' }, req.params)
	if (errors) return res.status(400).json({ message: errors[0] })
	next()
}

function updatePhotos(req: Request, res: Response, next: NextFunction) {
	const { errors } = validate({ id: 'string' }, req.params)
	if (errors) return res.status(400).json({ message: errors[0] })
	next()
}

function deletePhotos(req: Request, res: Response, next: NextFunction) {
	const rules = {
		photos: 'arrayof:string|min:1',
	}
	const body = validate(rules, req.body)
	if (body.errors) return res.status(400).json({ message: body.errors[0] })
	next()
}

export default {
	createProduct,
	updateProduct,
	deleteProduct,
	updatePhotos,
	deletePhotos,
}
