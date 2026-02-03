import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'
import auth from '../../../utils/auth'
const router = Router()


// !🔒 GET /admin/users
router.get('/', auth.authorizeAdmin, validations.getUsers, controllers.getUsers)

// !🔒 GET /admin/users/:id
router.get('/:id', auth.authorizeAdmin, validations.getUser, controllers.getUser)

// !🔒 PATCH /admin/users/:id
router.patch('/:id', auth.authorizeAdmin, validations.patchUser, controllers.patchUser)

module.exports = router
