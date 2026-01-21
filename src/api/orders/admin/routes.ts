import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'
import auth from '../../../utils/auth'

const router = Router()

router.get(
	'/orders',
	auth.authorizeSuperAdmin,
	validations.getOrders,
	controllers.getOrders
)

router.post(
	'/orders/:id/schedule',
	auth.authorizeSuperAdmin,
	validations.scheduleOrder,
	controllers.scheduleOrder
)

router.post(
	'/orders/:id/appoint-admin',
	auth.authorizeSuperAdmin,
	validations.appointAdmin,
	controllers.appointAdmin
)

router.post(
	'/orders/:id/refund',
	auth.authorizeSuperAdmin,
	validations.refundOrder,
	controllers.refundOrder
)

router.post(
	'/orders/:id/complete',
	auth.authorizeSuperAdmin,
	validations.completeOrder,
	controllers.completeOrder
)

module.exports = router
