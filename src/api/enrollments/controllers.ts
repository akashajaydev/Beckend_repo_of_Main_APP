import { Request, Response } from 'express'
import { Enrollment } from './models'
import { IUser } from '../users/models'

interface GetEnrollmentsQuery {
	limit?: string | number
	page?: string | number
}

async function getEnrollments(req: Request, res: Response) {
	try {
		const user = res.locals.user as IUser

		let { limit = 10, page = 1 } = req.query as unknown as GetEnrollmentsQuery

		if (+limit > 100) {
			limit = 100
		}

		const match = { user: user._id } as Record<string, any>

		const enrollments = await Enrollment.find(match)
			.sort({ createdAt: -1 })
			.skip((+page - 1) * +limit)
			.limit(+limit)
		const count = await Enrollment.countDocuments(match)

		return res.json({ enrollments, count })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function getEnrollment(req: Request, res: Response) {
	try {
		const user = res.locals.user as IUser
		const courseId = req.params.courseId

		const enrollment = await Enrollment.findOne({ user: user._id, course: courseId })
		if (!enrollment) {
			return res.status(404).json({ message: 'enrollment not found' })
		}

		return res.json({ enrollment })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

export default {
	getEnrollments,
	getEnrollment,
}
