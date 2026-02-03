import { Request, Response } from 'express'
import { type IUser, User } from './models'
import helpers from '../../utils/helpers'

async function postUser(req: Request, res: Response) {
	try {
		const { username, name, age, email, password } = req.body
		let _user = await User.findOne({
			$or: [{ _id: username }, { email }],
		})
		if (_user) {
			return res.status(409).json({ message: 'user already exist with this email/username' })
		}

		const user = await User.create({
			_id: username,
			name,
			age,
			email,
			password: helpers.getHash(password),
		})

		// @ts-ignore
		user.password = undefined

		return res.status(201).json({ user })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function getProfile(req: Request, res: Response) {
	try {
		let user = res.locals.user as IUser

		// @ts-ignore
		user.password = undefined

		return res.json({ user })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function patchUser(req: Request, res: Response) {
	try {
		const { name, email, age, password } = req.body
		let user = res.locals.user as IUser

		if (email && user.email !== email) {
			const _user = await User.findOne({ email })
			if (_user) {
				return res.status(409).json({ message: 'user with this email already exist' })
			}
			user.emailVerified = false
			user.otp = undefined
			user.otpExpiry = undefined
		}

		user.name = name ?? user.name
		user.email = email ?? user.email
		user.age = age ?? user.age
		user.password = password ? helpers.getHash(password) : user.password
		await user.save()

		let token: string | undefined
		if (email || password) {
			token = helpers.getToken(user)
		}

		return res.json({ token, message: 'user updated successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function putProfilePhoto(req: Request, res: Response) {
	try {
		let user = res.locals.user as IUser
		const file = req.file!
		const path = `users/${user._id}/${file.filename}`
		if (user.photo) {
			await helpers.deleteS3File(user.photo)
		}
		await helpers.uploadFile(file, path)
		user.photo = helpers.getS3FileUrl(path)
		await user.save()
		helpers.deleteFile(file)
		return res.status(201).json({ message: 'photo updated successfully', photo: user.photo })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function deleteProfilePhoto(req: Request, res: Response) {
	try {
		let user = res.locals.user as IUser
		if (!user.photo) {
			return res.status(404).json({ message: 'photo not found' })
		}
		await helpers.deleteS3File(user.photo)
		user.photo = undefined
		await user.save()
		return res.json({message: 'photo deleted successfully'})
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

const controllers = {
	postUser,
	getProfile,
	patchUser,
	putProfilePhoto,
	deleteProfilePhoto,
}

export default controllers
