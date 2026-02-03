import { Request, Response, NextFunction } from 'express'
import { validate } from 'super-easy-validator'
import constants from '../../utils/constants'

function getCourses(req: Request, res: Response, next: NextFunction) {
	try {
		const rules = {
      limit: 'optional|string|natural',
      page: 'optional|string|natural',
			search: 'optional|string', // title, subtitle, description, _id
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
		const { errors } = validate({id: `string|regex:${constants.courseRegex}`}, req.params)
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
	getCourses,
  getCourse,
}

export default validations
