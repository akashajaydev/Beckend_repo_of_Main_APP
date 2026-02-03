import { Request, Response } from 'express'
import { Coupon } from './models'

async function getCoupon(req: Request, res: Response) {
	try {
		const { id } = req.params

		const coupon = await Coupon.findById(id)
		if (!coupon) {
			return res.status(404).json({ message: 'coupon not found' })
		}

		return res.json({ coupon })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

const controllers = {
	getCoupon,
}

export default controllers
