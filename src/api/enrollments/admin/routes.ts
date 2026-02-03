import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'
import auth from '../../../utils/auth'
const router = Router()

// !🔒 GET /admin/enrollments
router.get('/', auth.authorizeAdmin, validations.getEnrollments, controllers.getEnrollments)

// !🔒 GET /admin/enrollments/:id
router.get('/:id', auth.authorizeAdmin, validations.getEnrollment, controllers.getEnrollment)

module.exports = router
