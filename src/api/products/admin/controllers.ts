import { Request, Response } from 'express'
import { Product } from '../models'
import helpers from '../../../utils/helpers'

async function createProduct(req: Request, res: Response) {
	try {
		const exists = await Product.findById(req.body._id)
		if (exists) {
			return res.status(409).json({ message: 'product already exists' })
		}

		await Product.create(req.body)
		return res.json({ message: 'Product created successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function updateProduct(req: Request, res: Response) {
	try {
		const product = await Product.findByIdAndUpdate(
			req.params.id,
			req.body,
			{ new: true }
		)

		if (!product) {
			return res.status(404).json({ message: 'product not found' })
		}

		return res.json({ message: 'Product updated successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function deleteProduct(req: Request, res: Response) {
	try {
		const product = await Product.findById(req.params.id)
		if (!product) {
			return res.status(404).json({ message: 'product not found' })
		}

		for (const photo of product.photos || []) {
			await helpers.deleteS3File(photo)
		}

		await product.deleteOne()
		return res.json({ message: 'Product deleted successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function addPhotos(req: Request, res: Response) {
	try {
		const product = await Product.findById(req.params.id)
		if (!product) {
			return res.status(404).json({ message: 'product not found' })
		}

		const uploaded: string[] = []

		for (const file of req.files as Express.Multer.File[]) {
			const path = `products/${product._id}/${file.originalname}`
			await helpers.uploadFile(file, path)
			uploaded.push(helpers.getS3FileUrl(path))
		}

		product.photos.push(...uploaded)
		await product.save()

		return res.json({ photos: product.photos })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function deletePhotos(req: Request, res: Response) {
	try {
		const product = await Product.findById(req.params.id)
		if (!product) {
			return res.status(404).json({ message: 'product not found' })
		}

		const toDelete = req.body.photos as string[]

		for (const photo of toDelete) {
			await helpers.deleteS3File(photo)
		}

		product.photos = product.photos.filter(p => !toDelete.includes(p))
		await product.save()

		return res.json({ photos: product.photos })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

export default {
	createProduct,
	updateProduct,
	deleteProduct,
	addPhotos,
	deletePhotos,
}
