
export type IFiles = Record<string, Express.Multer.File[]> | undefined
export type IFile = Express.Multer.File | undefined

interface EmailAttachmentFile {
	filename: string
	path: string
}

interface EmailAttachmentFileBuffer {
	filename: string
	content: Buffer
	encoding: 'utf8' | 'base64'
}

export type EmailAttachment = EmailAttachmentFile | EmailAttachmentFileBuffer
