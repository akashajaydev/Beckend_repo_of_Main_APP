import { Router } from 'express'
import validations from './validations'
import controllers from './controllers'
import { FileUploader, ImageUploader, VideoUploader } from '../../../utils/uploaders'
import auth from '../../../utils/auth'
const router = Router()

// ! courses

router.post('/', auth.authorizeAdmin, validations.postCourse, controllers.postCourse)

router.get('/', auth.authorizeAdmin, validations.getCourses, controllers.getCourses)

router.get('/:id', auth.authorizeAdmin, validations.getCourse, controllers.getCourse)

router.patch('/:id', auth.authorizeAdmin, validations.patchCourse, controllers.patchCourse)

router.delete('/:id', auth.authorizeAdmin, validations.deleteCourse, controllers.deleteCourse)

router.put(
	'/:id/image',
	ImageUploader.single('image'),
	auth.authorizeAdmin,
	validations.putCourseImage,
	controllers.putCourseImage
)

// ! sections

router.post('/:id/sections', auth.authorizeAdmin, validations.postSection, controllers.postSection)

router.patch('/:id/:sectionId', auth.authorizeAdmin, validations.patchSection, controllers.patchSection)

router.patch('/:id/:sectionId/reposition', auth.authorizeAdmin, validations.patchSectionReposition, controllers.patchSectionReposition)

router.delete('/:id/:sectionId', auth.authorizeAdmin, validations.deleteSection, controllers.deleteSection)

router.delete('/:id/:sectionId/:lectureId', auth.authorizeAdmin, validations.deleteLecture, controllers.deleteLecture)

// ! lectures

router.post(
	'/:id/:sectionId/lectures',
	auth.authorizeAdmin,
	validations.postLecture,
	controllers.postLecture
)

router.patch(
	'/:id/:sectionId/:lectureId',
	auth.authorizeAdmin,
	validations.patchLecture,
	controllers.patchLecture
)

router.patch('/:id/:sectionId/:lectureId/reposition', auth.authorizeAdmin, validations.patchLectureReposition, controllers.patchLectureReposition)

router.put(
	'/:id/:sectionId/:lectureId/video',
	VideoUploader.single('video'),
	auth.authorizeAdmin,
	validations.putLectureVideo,
	controllers.putLectureVideo
)

router.put(
	'/:id/:sectionId/:lectureId/files',
	FileUploader.single('resource'),
	auth.authorizeAdmin,
	validations.putLectureResource,
	controllers.putLectureResource
)

router.delete(
	'/:id/:sectionId/:lectureId/files',
	auth.authorizeAdmin,
	validations.deleteLectureResource,
	controllers.deleteLectureResource
)

module.exports = router
