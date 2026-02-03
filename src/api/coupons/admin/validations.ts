import { Request, Response, NextFunction } from 'express'
import { validate } from 'super-easy-validator'
import constants from '../../../utils/constants'

function postCoupon(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			_id: `string|regex:${constants.couponRegex}`,
			discountType: 'string|enums:percent,fixed',
			discount: 'positive',
			limit: 'optional|natural',
			maxDiscount: 'optional|positive',
			comments: 'optional|string|min:1',
			expiry: 'optional|datetime',
			minimumPurchase: 'optional|positive',
		}
		const { errors } = validate(rules, req.body)
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function getCoupons(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
      limit: 'optional|string|natural',
      page: 'optional|string|natural',
			search: 'optional|string', // comments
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

function getCoupon(req: Request, res: Response, next: NextFunction) {
	try {
		const { errors } = validate({ id: `string|regex:${constants.couponRegex}` }, req.params)
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function patchCoupon(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			limit: 'optional|natural',
			maxDiscount: 'optional|positive',
			active: 'optional|boolean',
			comments: 'optional|string|min:1',
			expiry: 'optional|datetime',
			minimumPurchase: 'optional|positive',
			id: `string|regex:${constants.couponRegex}`
		}

		const { errors } = validate(rules, { ...req.body, ...req.params })
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}

		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function deleteCoupon(req: Request, res: Response, next: NextFunction) {
	try {
		const { errors } = validate({ id: `string|regex:${constants.couponRegex}` }, req.params)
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
	postCoupon,
	getCoupons,
	getCoupon,
	patchCoupon,
	deleteCoupon,
}

export default validations
