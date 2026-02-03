import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'
import auth from '../../../utils/auth'
const router = Router()

router.get('/', auth.authorizeAdmin, validations.getFeedbacks, controllers.getFeedbacks)

router.patch('/:id', auth.authorizeAdmin, validations.patchFeedback, controllers.patchFeedback)

module.exports = router
