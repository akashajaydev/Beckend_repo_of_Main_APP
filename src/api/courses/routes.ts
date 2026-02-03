import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'
import auth from '../../utils/auth'
const router = Router()

router.get('/', validations.getCourses, controllers.getCourses)

router.get('/:id', auth.authorizeUser, validations.getCourse, controllers.getCourse)

module.exports = router
