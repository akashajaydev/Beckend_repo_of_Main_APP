import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'
import auth from '../../../utils/auth'

const router = Router()

// 🔐 POST /admin/auth/register (super-admin only)
router.post(
	'/register',
	auth.authorizeSuperAdmin,
	validations.postRegister,
	controllers.postRegister
)

// 🌍 POST /admin/auth/login
router.post(
	'/login',
	validations.postLogin,
	controllers.postLogin
)

// 🌍 POST /admin/auth/forget-password
router.post(
	'/forget-password',
	validations.postForgetPassword,
	controllers.postForgetPassword
)

// 🌍 POST /admin/auth/reset-password
router.post(
	'/reset-password',
	validations.postResetPassword,
	controllers.postResetPassword
)

module.exports = router
