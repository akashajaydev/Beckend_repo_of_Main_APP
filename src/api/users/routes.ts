import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'
import { ImageUploader } from '../../utils/uploaders'
import auth from '../../utils/auth'
const router = Router()

router.post('/', validations.postUser, controllers.postUser)

router.get('/', auth.authorizeUser, controllers.getProfile)

router.patch('/', auth.authorizeUser, validations.patchUser, controllers.patchUser)

router.put(
	'/photo',
	auth.authorizeUser,
	ImageUploader.single('photo'),
	validations.putProfilePhoto,
	controllers.putProfilePhoto
)

router.delete('/photo', auth.authorizeUser, controllers.deleteProfilePhoto)

module.exports = router
