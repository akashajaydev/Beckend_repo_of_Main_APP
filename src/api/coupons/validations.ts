import { Request, Response, NextFunction } from 'express'
import { validate } from 'super-easy-validator'
import constants from '../../utils/constants'

function getCoupon(req: Request, res: Response, next: NextFunction) {
	try {
		const { errors } = validate({id: `string|regex:${constants.couponRegex}`}, req.params)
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
  getCoupon,
}

export default validations
