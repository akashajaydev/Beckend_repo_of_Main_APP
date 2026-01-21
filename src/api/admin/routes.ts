import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'
import auth from '../../utils/auth'

const router = Router()

// 🔐 GET /admins (super-admin only)
router.get(
	'/',
	auth.authorizeSuperAdmin,
	validations.getAdmins,
	controllers.getAdmins
)

// 🔐 GET /admin/profile (admin + super-admin)
router.get(
	'/profile',
	auth.authorizeAdminAndSuperAdmin,
	validations.getAdminProfile,
	controllers.getAdminProfile
)

// 🔐 PATCH /admins/:id (super-admin only)
router.patch(
	'/:id',
	auth.authorizeSuperAdmin,
	validations.patchAdmin,
	controllers.patchAdmin
)

// 🔐 DELETE /admins/:id (super-admin only)
router.delete(
	'/:id',
	auth.authorizeSuperAdmin,
	validations.deleteAdmin,
	controllers.deleteAdmin
)

module.exports = router
