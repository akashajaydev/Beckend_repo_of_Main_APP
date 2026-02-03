import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'

const router = Router()

router.post(
	'/',
	validations.createOrder,
	controllers.createOrder
)

router.put(
	'/:id/files',
	validations.uploadFiles,
	controllers.uploadFiles
)

router.post(
	'/payments/webhook',
	controllers.paymentWebhook
)

module.exports = router
