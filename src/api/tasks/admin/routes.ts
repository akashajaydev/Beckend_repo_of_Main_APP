import express from 'express'
import controllers from './controllers'
import validations from './validations'
import auth from '../../../utils/auth'
import { FileUploader } from '../../../utils/uploaders'

const router = express.Router()

router.get(
	'/admin/tasks',
	auth.authorizeAdminAndSuperAdmin,
	validations.validateGetTasks,
	controllers.getAdminTasks
)

router.post(
	'/admin/tasks/:id/comment',
	auth.authorizeAdminAndSuperAdmin,
	validations.validateTaskComment,
	controllers.postTaskComment
)

router.put(
	'/admin/tasks/:id/files',
  validations.validateTaskFiles,
	auth.authorizeAdminAndSuperAdmin,
  FileUploader.array('files', 10),
	controllers.putTaskFiles
)

router.post(
	'/admin/tasks/:id/complete',
	auth.authorizeAdminAndSuperAdmin,
	validations.validateTaskComplete,
	controllers.completeTask
)

router.post(
	'/admin/tasks/:id/cancel',
	auth.authorizeAdminAndSuperAdmin,
	validations.validateTaskComplete,
	controllers.cancelTask
)

module.exports = router
