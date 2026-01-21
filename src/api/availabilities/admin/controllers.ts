import { Request, Response } from 'express'
import { Availability } from '../models'
import services from '../../../utils/services'

async function getAvailabilitiesByDate(req: Request, res: Response) {
	try {
		const { date } = req.params

		const availability = await Availability.findById(date)

		return res.json({
			availabilities: availability || null,
		})
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function updateAvailabilities(req: Request, res: Response) {
	try {
		const { date, available, unavailable } = req.body

		let availability

		if (unavailable) {
			availability = await services.markUnavailable({
				date,
				start: unavailable.start,
				end: unavailable.end,
				order: unavailable.order,
			})
		}

		if (available) {
			availability = await services.markAvailable({
				date,
				start: available.start,
				end: available.end,
			})
		}

		return res.json({ availabilities: availability })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

const controllers = {
	getAvailabilitiesByDate,
	updateAvailabilities,
}

export default controllers
