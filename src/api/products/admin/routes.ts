import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'
import auth from '../../../utils/auth'

const router = Router()

router.post(
	'/products',
	auth.authorizeSuperAdmin,
	validations.createProduct,
	controllers.createProduct
)

router.patch(
	'/products/:id',
	auth.authorizeSuperAdmin,
	validations.updateProduct,
	controllers.updateProduct
)

router.delete(
	'/products/:id',
	auth.authorizeSuperAdmin,
	validations.deleteProduct,
	controllers.deleteProduct
)

router.put(
	'/products/:id/photos',
	auth.authorizeSuperAdmin,
	validations.updatePhotos,
	controllers.addPhotos
)

router.delete(
	'/products/:id/photos',
	auth.authorizeSuperAdmin,
	validations.deletePhotos,
	controllers.deletePhotos
)

module.exports = router
