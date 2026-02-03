import { Request, Response } from 'express'
import { Coupon } from '../models'

interface PostCouponBody {
	_id: string
	discountType: 'percent' | 'fixed'
	discount: number
	limit?: number
	maxDiscount?: number
	comments?: string
	expiry?: string
	minimumPurchase?: number
}

async function postCoupon(req: Request, res: Response) {
	try {
		const { _id, discountType, discount, limit, maxDiscount, comments, expiry, minimumPurchase } =
			req.body as PostCouponBody

		let _coupon = await Coupon.findById(_id)
		if (_coupon) {
			return res.status(409).json({ message: 'coupon with this _id already exist' })
		}
		const coupon = await Coupon.create({ _id, discountType, discount, limit, maxDiscount, comments, expiry, minimumPurchase })

		return res.status(201).json({ coupon })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

interface GetCouponRequestQuery {
	limit?: string
	page?: string
	search?: string
}

async function getCoupons(req: Request, res: Response) {
	try {
		const { limit = 10, page = 1, search } = req.query as GetCouponRequestQuery

		let match: Record<string, any> = {}

		if (search) {
			match.$or = [{ comments: RegExp(search, 'i') }, { _id: RegExp(search, 'i') }]
		}

		let query = Coupon.find(match)
			.sort({ createdAt: -1 })
			.skip((+page - 1) * +limit)
			.limit(+limit)

		const coupons = await query
		const count = await Coupon.countDocuments(match)

		return res.json({ coupons, count })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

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

interface PatchCouponBody {
	limit?: number
	maxDiscount?: number
	minimumPurchase?: number
	active?: boolean
	comments?: string
	expiry?: string
}

async function patchCoupon(req: Request, res: Response) {
	try {
		const { limit, maxDiscount, active, comments, expiry, minimumPurchase } = req.body as PatchCouponBody
		const { id } = req.params

		const coupon = await Coupon.findById(id)
		if (!coupon) {
			return res.status(404).json({ message: 'coupon not found' })
		}

		coupon.limit = limit ?? coupon.limit
		coupon.maxDiscount = maxDiscount ?? coupon.maxDiscount
		if (typeof active === 'boolean') {
			coupon.active = active ?? coupon.active
		}
		coupon.comments = comments ?? coupon.comments
		if (expiry) {
			coupon.expiry = new Date(expiry)
		}
		coupon.minimumPurchase = minimumPurchase ?? coupon.minimumPurchase
		await coupon.save()

		return res.json({ message: 'coupon updated successfully', coupon })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function deleteCoupon(req: Request, res: Response) {
	try {
		const { id } = req.params

		const coupon = await Coupon.findById(id)
		if (!coupon) {
			return res.status(404).json({ message: 'coupon not found' })
		}

		await coupon.deleteOne()
		return res.json({ message: 'coupon deleted successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

const controllers = {
	postCoupon,
	getCoupons,
	getCoupon,
	patchCoupon,
	deleteCoupon
}

export default controllers
