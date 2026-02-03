import { Request, Response } from 'express'
import { IUser } from '../users/models'
import { Course } from './models'
import { Enrollment } from '../enrollments/models'

interface GetCourseRequestQuery {
	limit?: string
	page?: string
	search?: string
}

async function getCourses(req: Request, res: Response) {
	try {
		const { limit = 100, page = 1, search } = req.query as GetCourseRequestQuery

		let match: Record<string, any> = { published: true }

		if (search) {
			match.$or = [
				{ title: RegExp(search, 'i') },
				{ subtitle: RegExp(search, 'i') },
				{ description: RegExp(search, 'i') },
				{ _id: RegExp(search, 'i') }
			]
		}

		let query = Course.find(match, { sections: 0 })
			.sort({ createdAt: -1 })
			.skip((+page - 1) * +limit)
			.limit(+limit)

		const courses = await query
		const count = await Course.countDocuments(match)

		return res.json({ courses, count })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function getCourse(req: Request, res: Response) {
	try {
		const { id } = req.params
		let user = res.locals.user as IUser

		const enrollment = await Enrollment.find({ user: user._id, course: id })
		const course = await Course.findOne({ _id: id, published: true })
		if (!course) {
			return res.status(404).json({ message: 'course not found' })
		}

		if (!enrollment) {
			for (const section of course.sections) {
				for (const lecture of section.lectures) {
					if (!lecture.preview) {
						lecture.video = undefined
						lecture.resources = []
					}
				}
			}
		}

		return res.json({ course })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

const controllers = {
	getCourses,
	getCourse
}

export default controllers
