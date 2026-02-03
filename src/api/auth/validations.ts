import { Request, Response, NextFunction } from 'express'
import { validate } from 'super-easy-validator'

function postLogin(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			user: 'string|min:3',
			password: 'string|min:3',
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

function sendResetOtp(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			user: 'string|min:3',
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

function checkResetOtp(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			user: 'string|min:3',
			otp: 'string|natural|size:6'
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

function resetPassword(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			user: 'string|min:3',
			otp: 'string|natural|size:6',
			password: 'string|min:3'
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

const validations = {
	postLogin,
	sendResetOtp,
	checkResetOtp,
	resetPassword,
}

export default validations
