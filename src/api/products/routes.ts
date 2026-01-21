import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'

const router = Router()

// 🌍 GET /products
router.get(
	'/products',
	validations.getProducts,
	controllers.getProducts
)

// 🌍 GET /products/:id
router.get(
	'/products/:id',
	validations.getProduct,
	controllers.getProduct
)

module.exports = router
