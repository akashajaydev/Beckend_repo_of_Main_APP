import { Request, Response } from 'express'
import { Product } from './models'

async function getProducts(req: Request, res: Response) {
	try {
		let { limit = 10, page = 1 } = req.query as any
		limit = Math.min(+limit, 100)

		const products = await Product.find()
			.sort({ createdAt: -1 })
			.skip((page - 1) * limit)
			.limit(limit)

		const count = await Product.countDocuments()

		return res.json({ products, count })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function getProduct(req: Request, res: Response) {
	try {
		const product = await Product.findById(req.params.id)
		if (!product) {
			return res.status(404).json({ message: 'product not found' })
		}
		return res.json({ product })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

export default {
	getProducts,
	getProduct,
}
