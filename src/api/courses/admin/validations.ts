import { Request, Response, NextFunction } from 'express'
import { validate } from 'super-easy-validator'
import constants from '../../../utils/constants'

const idRule = `string|${constants.courseRegex}`

function postCourse(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			_id: idRule,
			title: 'string|min:5',
			subtitle: 'string|min:5',
			description: 'string|min:10',
			price: 'number|min:0',
			keywords: 'arrayof:string|arrayof:min:1'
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

function getCourses(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			limit: 'optional|string|natural',
			page: 'optional|string|natural',
			search: 'optional|string', // title, subtitle, description, _id
			sortBy: 'optional|enums:price,rating,createdAt',
			sortOrder: 'optional|enums:ascending,descending'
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

function getCourse(req: Request, res: Response, next: NextFunction) {
	try {
		const { errors } = validate({ id: idRule }, req.params)
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function patchCourse(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			title: 'optional|string|min:5',
			subtitle: 'optional|string|min:5',
			description: 'optional|string|min:10',
			price: 'optional|positive',
			keywords: 'optional|arrayof:string|arrayof:min:1',
			published: 'optional|boolean',
			id: idRule
		}

		const { errors } = validate(rules, { ...req.body, ...req.params })
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}

		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function deleteCourse(req: Request, res: Response, next: NextFunction) {
	try {
		const { errors } = validate({ id: idRule }, req.params)
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

// ! sections

function postSection(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			_id: idRule,
			title: 'string|min:5',
			description: 'string|min:10',
			id: idRule,
		}
		const { errors } = validate(rules, {...req.body, ...req.params})
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function patchSection(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			title: 'optional|string|min:5',
			description: 'optional|string|min:10',
			id: idRule,
			sectionId: idRule
		}
		const { errors } = validate(rules, {...req.body, ...req.params})
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function patchSectionReposition(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			position: 'enums:up,down',
			id: idRule,
			sectionId: idRule
		}
		const { errors } = validate(rules, {...req.body, ...req.params})
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function deleteSection(req: Request, res: Response, next: NextFunction) {
	try {
		const { errors } = validate({ id: idRule, sectionId: idRule }, req.params)
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

// ! lectures

function postLecture(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			_id: idRule,
			title: 'string|min:5',
			description: 'string|min:10',
			id: idRule,
			sectionId: idRule,
		}
		const { errors } = validate(rules, {...req.body, ...req.params})
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function patchLecture(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			title: 'optional|string|min:5',
			description: 'optional|string|min:10',
			preview: 'optional|boolean',
			id: idRule,
			sectionId: idRule,
			lectureId: idRule,
		}
		const { errors } = validate(rules, {...req.body, ...req.params})
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function patchLectureReposition(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			position: 'enums:up,down',
			id: idRule,
			sectionId: idRule,
			lectureId: idRule,
		}
		const { errors } = validate(rules, {...req.body, ...req.params})
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function deleteLecture(req: Request, res: Response, next: NextFunction) {
	try {
		const { errors } = validate({ id: idRule, sectionId: idRule, lectureId: idRule }, req.params)
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function putCourseImage(req: Request, res: Response, next: NextFunction) {
	try {
		const { errors } = validate({ id: idRule }, req.params)
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}
		if (!req.file) {
			return res.status(400).json({ message: 'image is required' })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function putLectureVideo(req: Request, res: Response, next: NextFunction) {
	try {
		const { errors } = validate({ id: idRule, sectionId: idRule, lectureId: idRule }, req.params)
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}
		if (!req.file) {
			return res.status(400).json({ message: 'video is required' })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function putLectureResource(req: Request, res: Response, next: NextFunction) {
	try {
		const { errors } = validate({ id: idRule, sectionId: idRule, lectureId: idRule }, req.params)
		if (errors) {
			return res.status(400).json({ message: errors[0] })
		}
		if (!req.file) {
			return res.status(400).json({ message: 'resource is required' })
		}
		return next()
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

function deleteLectureResource(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
			id: idRule,
			sectionId: idRule,
			lectureId: idRule,
			resource: 'string|min:3'
		}
		const { errors } = validate(rules, { ...req.params, ...req.body })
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
	deleteLectureResource,
}

export default validations
