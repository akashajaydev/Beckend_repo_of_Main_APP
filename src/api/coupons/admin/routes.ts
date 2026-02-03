import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'
import auth from '../../../utils/auth'
const router = Router()

router.post('/', auth.authorizeAdmin, validations.postCoupon, controllers.postCoupon)

router.get('/', auth.authorizeAdmin, validations.getCoupons, controllers.getCoupons)

router.get('/:id', auth.authorizeAdmin, validations.getCoupon, controllers.getCoupon)

router.patch('/:id', auth.authorizeAdmin, validations.patchCoupon, controllers.patchCoupon)

router.delete('/:id', auth.authorizeAdmin, validations.deleteCoupon, controllers.deleteCoupon)

module.exports = router
