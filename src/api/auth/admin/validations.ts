import { validate } from 'super-easy-validator'
import { Request, Response, NextFunction } from 'express'

function postRegister(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			name: 'string',
			email: 'email',
			phone: 'phone',
			password: 'string|min:6',
			role: 'string|enums:admin:baba',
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

function postLogin(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			email: 'email',
			password: 'string',
			fcmToken: 'optional|string',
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

function postForgetPassword(req: Request, res: Response, next: NextFunction) {
	try {
		const { errors } = validate({ email: 'email' }, req.body)
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}

		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function postResetPassword(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			email: 'email',
			otp: 'string|natural|size:4',
			newPassword: 'string|min:6',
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

export default {
	postRegister,
	postLogin,
	postForgetPassword,
	postResetPassword,
}
