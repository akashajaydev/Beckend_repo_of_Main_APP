import { Request, Response, NextFunction } from 'express'
import Validator from 'super-easy-validator'

function validateGetAvailabilities(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			date: 'dateonly',
		}

		const { errors } = Validator.validate(rules, req.params)
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}

		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function validateUpdateAvailabilities(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			date: 'dateonly',

			available: {
				start: 'time',
				end: 'time',
			},

			unavailable: {
				start: 'time',
				end: 'time',
				order: 'optional|mongoid',
			},

			$atleast: 'available|unavailable',
		}

		const { errors } = Validator.validate(rules, req.body)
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
	validateGetAvailabilities,
	validateUpdateAvailabilities,
}

export default validations
