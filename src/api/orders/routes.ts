import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'

const router = Router()

router.post(
	'/orders',
	validations.createOrder,
	controllers.createOrder
)

router.put(
	'/orders/:id/files',
	validations.uploadFiles,
	controllers.uploadFiles
)

router.post(
	'/orders/payments/webhook',
	controllers.paymentWebhook
)

module.exports = router
