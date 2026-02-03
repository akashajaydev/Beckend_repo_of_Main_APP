import { Request, Response } from 'express'
import { User } from '../models'

interface GetUsersQuery {
	limit?: string | number
	page?: string | number
}

async function getUsers(req: Request, res: Response) {
	try {
		let { limit = 10, page = 1 } = req.query as unknown as GetUsersQuery

		if (+limit > 100) {
			limit = 100
		}

		const match = {} as Record<string, any>
		const users = await User.find(match, {password: 0, otp: 0, otpExpiry: 0})
			.sort({ updatedAt: -1 })
			.skip((+page - 1) * +limit)
			.limit(+limit)
		const count = await User.countDocuments(match)

		return res.json({ users, count })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function getUser(req: Request, res: Response) {
	try {
		const id = req.params.id
		const user = await User.findOne({ _id: id }, {password: 0, otp: 0, otpExpiry: 0})
		return res.json({ user })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

interface PatchUserBody {
	disabledTill?: Date | null
	terminated?: boolean
}

async function patchUser(req: Request, res: Response) {
	try {
		const { id } = req.params
		let user = await User.findById(id)
		if (!user) {
			return res.status(404).json({ message: 'user not found' })
		}

		const {disabledTill, terminated} = req.body as PatchUserBody

		if(disabledTill !== undefined) {
			user.disabledTill = disabledTill ? new Date(disabledTill) : undefined
		}
		if(typeof terminated === 'boolean') {
			user.terminated = terminated || undefined
		}
		await user.save()

		return res.json({ message: 'user updated successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

const controllers = {
	getUsers,
	getUser,
	patchUser
}

export default controllers
