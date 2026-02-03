import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'
const router = Router()

router.post('/', validations.postFeedback, controllers.postFeedback)

module.exports = router
