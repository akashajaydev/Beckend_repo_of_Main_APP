import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'

const router = Router()

router.post('/', validations.postContact, controllers.postContact)

module.exports = router
