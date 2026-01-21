import multer from 'multer'

export const ImageUploader = multer({
	fileFilter: (req, file, cb) => {
		if (file.mimetype.startsWith('image/')) {
			return cb(null, true)
		}
		return cb(new Error('File type is invalid'))
	},
	limits: {
		fieldSize: 10 * 1024 * 1024,
	},
	storage: multer.diskStorage({
		destination: './uploads',
		filename: (req, file, cb) => {
			const suffix = Date.now() + '-' + `${Math.random()}`.substring(2)
			return cb(null, suffix + '-' + file.originalname)
		},
	}),
})

export const VideoUploader = multer({
	fileFilter: (req, file, cb) => {
		if (file.mimetype.startsWith('video/')) {
			return cb(null, true)
		}
		return cb(new Error('File type is invalid'))
	},
	limits: {
		fieldSize: 500 * 1024 * 1024, // 10 MB
	},
	storage: multer.diskStorage({
		destination: './uploads',
		filename: (req, file, cb) => {
			const suffix = Date.now() + '-' + `${Math.random()}`.substring(2)
			return cb(null, suffix + '-' + file.originalname)
		},
	}),
})

export const ImageUploaderMemory = multer({
	fileFilter: (req, file, cb) => {
		if (file.mimetype.startsWith('image/')) {
			return cb(null, true)
		}
		return cb(new Error('File type is invalid'))
	},
	limits: {
		fileSize: 10 * 1024 * 1024,
	},
	storage: multer.memoryStorage(),
})

export const PdfUploader = multer({
	fileFilter: (req, file, cb) => {
		if (file.mimetype.startsWith('application/pdf')) {
			return cb(null, true)
		}
		return cb(new Error('File type is invalid'))
	},
	limits: {
		fieldSize: 10 * 1024 * 1024,
	},
	storage: multer.diskStorage({
		destination: './uploads',
		filename: (req, file, cb) => {
			const suffix = Date.now() + '-' + `${Math.random()}`.substring(2)
			return cb(null, suffix + '-' + file.originalname)
		},
	}),
})

export const FileUploader = multer({
	fileFilter: (req, file, cb) => {
		return cb(null, true)
	},
	limits: {
		fieldSize: 10 * 1024 * 1024,
	},
	storage: multer.diskStorage({
		destination: './uploads',
		filename: (req, file, cb) => {
			const suffix = Date.now() + '-' + `${Math.random()}`.substring(2)
			return cb(null, suffix + '-' + file.originalname)
		},
	}),
})
