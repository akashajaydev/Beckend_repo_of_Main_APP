import { Request, Response, NextFunction } from 'express'
import { validate } from 'super-easy-validator'
import { IUser } from './models'

function postUser(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			username: 'username',
			email: 'email',
			age: 'natural|min:10|max:100',
			password: 'string|min:3',
			name: 'string|min:3',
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

function patchUser(req: Request, res: Response, next: NextFunction) {
	try {
		const user = res.locals.user as IUser

		const rules = {
			name: 'optional|string|min:3',
			email: 'optional|email',
			age: 'optional|natural|min:18|max:80',
			password: 'optional|string|min:3',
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

function putProfilePhoto(req: Request, res: Response, next: NextFunction) {
	try {
		if (!req.file) {
			return res.status(400).json({ message: 'photo is required' })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

const validations = {
	postUser,
	patchUser,
	putProfilePhoto
}

export default validations
