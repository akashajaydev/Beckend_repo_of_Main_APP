import { Request, Response, NextFunction } from 'express'
import { validate } from 'super-easy-validator'

function getUsers(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			limit: 'optional|string|natural',
			page: 'optional|string|natural'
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

function getUser(req: Request, res: Response, next: NextFunction) {
	try {
		const { errors } = validate({ id: 'username' }, req.params)
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}

		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function patchUser(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			disabledTill: 'optional|nullable|datetime',
			terminated: 'optional|boolean',
		}
		const { errors } = validate(rules, req.params)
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
	getUsers,
	getUser,
	patchUser
}

export default validations
