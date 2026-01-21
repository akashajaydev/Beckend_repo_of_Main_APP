import { validate } from 'super-easy-validator'
import { Request, Response, NextFunction } from 'express'

function getAdmins(req: Request, res: Response, next: NextFunction) {
	try {
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function getAdminProfile(req: Request, res: Response, next: NextFunction) {
	try {
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function patchAdmin(req: Request, res: Response, next: NextFunction) {
	try {
		const paramsRules = { id: 'mongoid' }
		const bodyRules = {
			name: 'optional|name',
			email: 'optional|email',
			phone: 'optional|phone',
			password: 'optional|string|min:6',
			removeAllLoggedinDevices: 'optional|boolean',
		}

		const paramsCheck = validate(paramsRules, req.params)
		if (paramsCheck.errors) {
			return res.status(400).json({ message: paramsCheck.errors[0] })
		}

		const bodyCheck = validate(bodyRules, req.body)
		if (bodyCheck.errors) {
			return res.status(400).json({ message: bodyCheck.errors[0] })
		}

		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function deleteAdmin(req: Request, res: Response, next: NextFunction) {
	try {
		const { errors } = validate({ id: 'mongoid' }, req.params)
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
	getAdmins,
	getAdminProfile,
	patchAdmin,
	deleteAdmin,
}
