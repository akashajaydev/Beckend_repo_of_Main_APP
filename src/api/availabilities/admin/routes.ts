import express from 'express'
import controllers from './controllers'
import validations from './validations'
import auth from '../../../utils/auth'

const router = express.Router()

router.get(
	'/admin/availabilities/:date',
	auth.authorizeSuperAdmin,
	validations.validateGetAvailabilities,
	controllers.getAvailabilitiesByDate
)

router.put(
	'/admin/availabilities',
	auth.authorizeSuperAdmin,
	validations.validateUpdateAvailabilities,
	controllers.updateAvailabilities
)

module.exports = router
