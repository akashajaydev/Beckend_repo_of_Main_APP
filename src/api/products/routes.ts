import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'

const router = Router()

// 🌍 GET /products
router.get(
	'/',
	validations.getProducts,
	controllers.getProducts
)

// 🌍 GET /products/:id
router.get(
	'/:id',
	validations.getProduct,
	controllers.getProduct
)

module.exports = router
