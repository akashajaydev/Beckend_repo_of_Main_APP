import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'
const router = Router()

router.post('/login', validations.postLogin, controllers.postLogin)

router.post('/send-reset-otp', validations.sendResetOtp, controllers.sendResetOtp)

router.post('/check-reset-otp', validations.checkResetOtp, controllers.checkResetOtp)

router.post('/reset-password', validations.resetPassword, controllers.resetPassword)

module.exports = router
