import { Request, Response } from 'express'
import { Feedback } from './models'

async function postFeedback(req: Request, res: Response) {
	try {
		const { name, email, feedback } = req.body
		let _feedback = await Feedback.create({ name, email, feedback })
		return res.status(201).json({ feedback: _feedback })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

const controllers = {
	postFeedback
}

export default controllers
