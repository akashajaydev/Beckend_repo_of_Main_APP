import { Request, Response } from 'express'
import helpers from '../../../utils/helpers'
import { Course } from '../models'

// ! courses

async function postCourse(req: Request, res: Response) {
	try {
		const { _id, title, subtitle, description, price, keywords } = req.body

		const _course = await Course.findById(_id)
		if(_course) {
			return res.status(409).json({message: 'course with this _id already exist'})
		}

		const course = await Course.create({ _id, title, subtitle, description, price, keywords })

		return res.status(201).json({ course })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

interface GetCourseRequestQuery {
	limit?: string
	page?: string
	search?: string
}

async function getCourses(req: Request, res: Response) {
	try {
		const { limit = 10, page = 1, search } = req.query as GetCourseRequestQuery

		let match: Record<string, any> = {}

		if (search) {
			match.$or = [
				{ title: RegExp(search, 'i') },
				{ subtitle: RegExp(search, 'i') },
				{ description: RegExp(search, 'i') },
				{ _id: RegExp(search, 'i') },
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

		const course = await Course.findById(id)
		if (!course) {
			return res.status(404).json({ message: 'course not found' })
		}

		return res.json({ course })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

interface PatchCourseBody {
	title?: string
	subtitle?: string
	description?: string
	price?: number
	keywords?: string[]
	sections?: any[]
	published?: boolean
}

async function patchCourse(req: Request, res: Response) {
	try {
		const { title, subtitle, description, price, keywords, published } = req.body as PatchCourseBody
		const { id } = req.params

		const course = await Course.findById(id)
		if (!course) {
			return res.status(404).json({ message: 'course not found' })
		}

		course.title = title ?? course.title
		course.subtitle = subtitle ?? course.subtitle
		course.description = description ?? course.description
		course.price = price ?? course.price
		course.keywords = keywords ?? course.keywords
		course.published = typeof published === 'boolean' ? published : course.published
		await course.save()

		return res.json({ message: 'course updated successfully', course })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function deleteCourse(req: Request, res: Response) {
	try {
		const { id } = req.params

		const course = await Course.findById(id)
		if (!course) {
			return res.status(404).json({ message: 'course not found' })
		}

		await course.deleteOne()
		if (course.image) {
			helpers.deleteS3File(course.image).catch(console.log)
		}
		for (const section of course.sections) {
			for (const lecture of section.lectures) {
				if (lecture.video) {
					helpers.deleteS3File(lecture.video).catch(console.log)
				}
				for (const resource of lecture.resources) {
					helpers.deleteS3File(resource).catch(console.log)
				}
			}
		}

		return res.json({ message: 'course deleted successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

// ! sections

interface PostSection {
	_id: string
	title: string
	description: string
}

async function postSection(req: Request, res: Response) {
	try {
		const { _id, title, description } = req.body as PostSection
		const { id } = req.params

		const course = await Course.findById(id)
		if (!course) {
			return res.status(404).json({ message: 'course not found' })
		}

		if(course.sections.some(e => e._id === _id)) {
			return res.status(409).json({message: 'section with this _id already exist'})
		}

		course.sections.push({ _id, title, description })
		await course.save()

		return res.json({ message: 'section added successfully', section: course.sections.at(-1) })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function patchSection(req: Request, res: Response) {
	try {
		const { title, description } = req.body as PatchCourseBody
		const { id, sectionId } = req.params

		const course = await Course.findById(id)
		if (!course) {
			return res.status(404).json({ message: 'course not found' })
		}

		const section = course.sections.find((e) => `${e._id}` === sectionId)
		if (!section) {
			return res.status(404).json({ message: 'section not found' })
		}

		section.title = title ?? section.title
		section.description = description ?? section.description
		await course.save()

		return res.json({ message: 'section updated successfully', section: section })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function patchSectionReposition(req: Request, res: Response) {
	try {
		const { position } = req.body as { position: 'up' | 'down' }
		const { id, sectionId } = req.params

		const course = await Course.findById(id)
		if (!course) {
			return res.status(404).json({ message: 'course not found' })
		}

		const section = course.sections.find((e) => `${e._id}` === sectionId)
		if (!section) {
			return res.status(404).json({ message: 'section not found' })
		}
		const sectionIndex = course.sections.findIndex((e) => `${e._id}` === sectionId)

		if(position === 'up') {
			if (sectionIndex === 0) {
				return res.status(400).json({ message: 'section is already at top' })
			}
			const upperIndex = sectionIndex - 1
			const temp = course.sections[upperIndex]
			course.sections[upperIndex] = course.sections[sectionIndex]
			course.sections[sectionIndex] = temp
		} else {
			if (sectionIndex === course.sections.length - 1) {
				return res.status(400).json({ message: 'section is already at bottom' })
			}
			const lowerIndex = sectionIndex + 1
			const temp = course.sections[lowerIndex]
			course.sections[lowerIndex] = course.sections[sectionIndex]
			course.sections[sectionIndex] = temp
		}
		await course.save()

		return res.json({ message: 'section position updated successfully', sections: course.sections })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function deleteSection(req: Request, res: Response) {
	try {
		const { id, sectionId } = req.params

		const course = await Course.findById(id)
		if (!course) {
			return res.status(404).json({ message: 'course not found' })
		}

		const section = course.sections.find((e) => `${e._id}` === sectionId)
		if (!section) {
			return res.status(404).json({ message: 'section not found' })
		}

		// @ts-ignore
		course.sections = course.sections.filter((e) => `${e._id}` !== sectionId)
		await course.save()

		for (const lecture of section.lectures) {
			if (lecture.video) {
				helpers.deleteS3File(lecture.video).catch(console.log)
			}
			lecture.resources.forEach((e) => helpers.deleteS3File(e).catch(console.log))
		}

		return res.json({ message: 'section deleted successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

// ! lectures

interface PostLectureBody {
	_id: string
	title: string
	description: string
}

async function postLecture(req: Request, res: Response) {
	try {
		const { _id, title, description } = req.body as PostLectureBody
		const { id, sectionId } = req.params

		const course = await Course.findById(id)
		if (!course) {
			return res.status(404).json({ message: 'course not found' })
		}

		const section = course.sections.find((e) => `${e._id}` === sectionId)
		if (!section) {
			return res.status(404).json({ message: 'section not found' })
		}

		if(course.sections.some(s => s.lectures.some(e => e._id === _id))) {
			return res.status(409).json({message: 'lecture with this _id already exist'})
		}

		section.lectures.push({ _id, title, description })
		await course.save()

		return res.json({ message: 'lecture added successfully', lecture: section.lectures.at(-1) })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

interface PatchLectureBody {
	title?: string
	description?: string
	preview?: boolean
}

async function patchLecture(req: Request, res: Response) {
	try {
		const { title, description, preview } = req.body as PatchLectureBody
		const { id, sectionId, lectureId } = req.params

		const course = await Course.findById(id)
		if (!course) {
			return res.status(404).json({ message: 'course not found' })
		}

		const section = course.sections.find((e) => `${e._id}` === sectionId)
		if (!section) {
			return res.status(404).json({ message: 'section not found' })
		}

		const lecture = section.lectures.find((e) => `${e._id}` === lectureId)
		if (!lecture) {
			return res.status(404).json({ message: 'lecture not found' })
		}

		lecture.title = title ?? lecture.title
		lecture.description = description ?? lecture.description
		if(typeof preview === 'boolean') {
			lecture.preview = preview
		}
		await course.save()

		return res.json({ message: 'lecture updated successfully', lecture })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function patchLectureReposition(req: Request, res: Response) {
	try {
		const { position } = req.body as { position: 'up' | 'down' }
		const { id, sectionId, lectureId } = req.params

		const course = await Course.findById(id)
		if (!course) {
			return res.status(404).json({ message: 'course not found' })
		}

		const section = course.sections.find((e) => `${e._id}` === sectionId)
		if (!section) {
			return res.status(404).json({ message: 'section not found' })
		}

		const lecture = section.lectures.find((e) => `${e._id}` === lectureId)
		if (!lecture) {
			return res.status(404).json({ message: 'lecture not found' })
		}
		const lectureIndex = section.lectures.findIndex((e) => `${e._id}` === lectureId)

		if(position === 'up') {
			if (lectureIndex === 0) {
				return res.status(400).json({ message: 'lecture is already at top' })
			}
			const upperIndex = lectureIndex - 1
			const temp = section.lectures[upperIndex]
			section.lectures[upperIndex] = section.lectures[lectureIndex]
			section.lectures[lectureIndex] = temp
		} else {
			if (lectureIndex === section.lectures.length - 1) {
				return res.status(400).json({ message: 'lecture is already at bottom' })
			}
			const lowerIndex = lectureIndex + 1
			const temp = section.lectures[lowerIndex]
			section.lectures[lowerIndex] = section.lectures[lectureIndex]
			section.lectures[lectureIndex] = temp
		}
		await course.save()

		return res.json({ message: 'lecture position updated successfully', lectures: section.lectures })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function deleteLecture(req: Request, res: Response) {
	try {
		const { id, sectionId, lectureId } = req.params

		const course = await Course.findById(id)
		if (!course) {
			return res.status(404).json({ message: 'course not found' })
		}

		const section = course.sections.find((e) => `${e._id}` === sectionId)
		if (!section) {
			return res.status(404).json({ message: 'section not found' })
		}

		const lecture: any = section.lectures.find((e) => `${e._id}` === lectureId)
		if (!lecture) {
			return res.status(404).json({ message: 'lecture not found' })
		}

		// @ts-ignore
		section.lectures = section.lectures.filter((e) => `${e._id}` !== lectureId)
		await course.save()

		if (lecture.video) {
			helpers.deleteS3File(lecture.video).catch(console.log)
		}
		lecture.resources.forEach((e: any) => helpers.deleteS3File(e).catch(console.log))

		return res.json({ message: 'lecture deleted successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function putCourseImage(req: Request, res: Response) {
	try {
		const { id } = req.params

		const course = await Course.findById(id)
		if (!course) {
			return res.status(404).json({ message: 'course not found' })
		}

		if (course.image) {
			await helpers.deleteS3File(course.image)
		}

		const file = req.file!
		const path = `courses/${course._id}/${file.filename}`
		await helpers.uploadFile(file, path)
		course.image = helpers.getS3FileUrl(path)
		await course.save()
		helpers.deleteFile(file)

		return res.status(201).json({
			message: 'image added successfully',
			image: course.image
		})
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function putLectureVideo(req: Request, res: Response) {
	try {
		const { id, sectionId, lectureId } = req.params

		const course = await Course.findById(id)
		if (!course) {
			return res.status(404).json({ message: 'course not found' })
		}

		const section = course.sections.find((e) => `${e._id}` === sectionId)
		if (!section) {
			return res.status(404).json({ message: 'section not found' })
		}
		const lecture = section.lectures.find((e) => `${e._id}` === lectureId)
		if (!lecture) {
			return res.status(404).json({ message: 'lecture not found' })
		}

		if (lecture.video) {
			await helpers.deleteS3File(lecture.video)
		}

		const file = req.file!
		const path = `courses/${course._id}/${sectionId}/${lectureId}/${file.filename}`
		await helpers.uploadFile(file, path)
		lecture.video = helpers.getS3FileUrl(path)
		await course.save()
		helpers.deleteFile(file)

		return res.status(201).json({
			message: 'video added successfully',
			video: lecture.video
		})
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function putLectureResource(req: Request, res: Response) {
	try {
		const { id, sectionId, lectureId } = req.params

		const course = await Course.findById(id)
		if (!course) {
			return res.status(404).json({ message: 'course not found' })
		}

		const section = course.sections.find((e) => `${e._id}` === sectionId)
		if (!section) {
			return res.status(404).json({ message: 'section not found' })
		}
		const lecture = section.lectures.find((e) => `${e._id}` === lectureId)
		if (!lecture) {
			return res.status(404).json({ message: 'lecture not found' })
		}

		const file = req.file!
		const path = `courses/${course._id}/${sectionId}/${lectureId}/${file.filename}`
		await helpers.uploadFile(file, path)
		lecture.resources.push(helpers.getS3FileUrl(path))
		await course.save()
		helpers.deleteFile(file)

		return res.status(201).json({
			message: 'resource added successfully',
			resource: lecture.resources.at(-1)
		})
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function deleteLectureResource(req: Request, res: Response) {
	try {
		const { id, sectionId, lectureId } = req.params
		const resource = req.body.resource

		const course = await Course.findById(id)
		if (!course) {
			return res.status(404).json({ message: 'course not found' })
		}

		const section = course.sections.find((e) => `${e._id}` === sectionId)
		if (!section) {
			return res.status(404).json({ message: 'section not found' })
		}
		const lecture = section.lectures.find((e) => `${e._id}` === lectureId)
		if (!lecture) {
			return res.status(404).json({ message: 'lecture not found' })
		}

		if (!lecture.resources.includes(resource)) {
			return res.status(404).json({ message: 'resource not found' })
		}

		await helpers.deleteS3File(resource)
		lecture.resources = lecture.resources.filter((e) => e !== resource)
		await course.save()

		return res.json({ message: 'Resource removed successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

const controllers = {
	postCourse,
	getCourses,
	getCourse,
	patchCourse,
	deleteCourse,
	putCourseImage,

	postSection,
	patchSection,
	patchSectionReposition,
	deleteSection,

	postLecture,
	patchLecture,
	patchLectureReposition,
	deleteLecture,
	putLectureVideo,
	putLectureResource,
	deleteLectureResource
}

export default controllers
