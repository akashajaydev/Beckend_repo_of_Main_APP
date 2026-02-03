import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'
import auth from '../../utils/auth'
const router = Router()

// !🔒 GET /enrollments
router.get('/', auth.authorizeUser, validations.getEnrollments, controllers.getEnrollments)

// !🔒 GET /enrollments/:courseId
router.get('/:courseId', auth.authorizeUser, validations.getEnrollment, controllers.getEnrollment)

module.exports = router
