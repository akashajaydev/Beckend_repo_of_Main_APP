import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'
import auth from '../../utils/auth'
const router = Router()

router.get('/:id', auth.authorizeUser, validations.getCoupon, controllers.getCoupon)

module.exports = router
