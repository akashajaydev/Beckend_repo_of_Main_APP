import { Request, Response } from 'express'
import { Feedback } from '../models'

interface GetFeedbackRequestQuery {
	limit?: string
	page?: string
	search?: string
}

async function getFeedbacks(req: Request, res: Response) {
	try {
		const { limit = 10, page = 1, search } = req.query as GetFeedbackRequestQuery

		let match: Record<string, any> = {}

		if (search) {
			match.$or = [{ name: RegExp(search, 'i') }, { email: RegExp(search, 'i') }, { feedback: RegExp(search, 'i') }]
		}

		let query = Feedback.find(match)
			.sort({ createdAt: -1 })
			.skip((+page - 1) * +limit)
			.limit(+limit)

		const feedbacks = await query
		const count = await Feedback.countDocuments(match)

		return res.json({ feedbacks, count })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

interface PatchFeedbackBody {
	status: 'resolved' | 'rejected'
}

async function patchFeedback(req: Request, res: Response) {
	try {
		const {
			status
		} = req.body as PatchFeedbackBody
		const { id } = req.params

		const feedback = await Feedback.findById(id)
		if (!feedback) {
			return res.status(404).json({ message: 'feedback not found' })
		}

		if(feedback.status !== 'pending') {
			return res.status(403).json({message: 'Can only update if status is pending'})
		}

		feedback.status = status ?? feedback.status
		await feedback.save()

		return res.json({ message: 'feedback updated successfully', feedback })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

const controllers = {
	getFeedbacks,
	patchFeedback
}

export default controllers
