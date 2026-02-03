import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'
const router = Router()

router.post('/post', validations.postAppointment, controllers.postAppointment)


module.exports = router
