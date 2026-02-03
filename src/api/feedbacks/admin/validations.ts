import { Request, Response, NextFunction } from 'express'
import { validate } from 'super-easy-validator'

function getFeedbacks(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			limit: 'optional|string|natural',
			page: 'optional|string|natural',
			search: 'optional|string', // name, email, feedback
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

function patchFeedback(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			status: 'enums:resolved,rejected',
			id: 'mongoid'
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

const validations = {
	getFeedbacks,
	patchFeedback
}

export default validations
