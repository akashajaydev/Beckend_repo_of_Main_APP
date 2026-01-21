import { Request, Response, NextFunction } from 'express'
import Validator from 'super-easy-validator'

function validateGetTasks(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			limit: 'optional|string|natural',
			page: 'optional|string|natural',
			admin: 'optional|mongoid',
		}

		const { errors } = Validator.validate(rules, req.query)
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}

		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function validateTaskComment(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			id: 'mongoid',
			comment: 'string|min:1',
		}

		const { errors } = Validator.validate(
			rules,
			{ ...req.params, ...req.body }
		)

		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}

		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function validateTaskComplete(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			id: 'mongoid',
			comment: 'optional|string|min:1',
		}

		const { errors } = Validator.validate(
			rules,
			{ ...req.params, ...req.body }
		)

		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}

		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function validateTaskFiles(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			id: 'mongoid',
			comment: 'optional|string|min:1',
		}

		const { errors } = Validator.validate(
			rules,
			{ ...req.params, ...req.body }
		)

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
	validateGetTasks,
	validateTaskComment,
	validateTaskComplete,
  validateTaskFiles,
}

export default validations
