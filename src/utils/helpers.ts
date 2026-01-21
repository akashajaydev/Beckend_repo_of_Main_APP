import fs from 'fs'
import crypto from 'crypto'
import nodemailer from 'nodemailer'
import jwt from 'jsonwebtoken'
import {
	PutObjectCommand,
	DeleteObjectCommand,
	CopyObjectCommand,
	ListObjectsV2Command,
} from '@aws-sdk/client-s3'
import { IAdmin } from '../api/admin/models'
import constants from './constants'
import config from './config'
import { EmailAttachment } from './types'

function deleteOldFiles(directory = 'uploads', maxAgeInMinutes = 5) {
	try {
		const currentTime = new Date()
		const maxAge = maxAgeInMinutes * 60 * 1000

		const files = fs.readdirSync(directory)
		for (const file of files) {
			const filePath = directory + '/' + file
			const stats = fs.statSync(filePath)
			const fileAge = currentTime.getTime() - stats.birthtime.getTime()

			if (fileAge > maxAge) {
				fs.unlinkSync(filePath)
				console.log(`Deleted: ${filePath}`)
			}
		}
	} catch (err) {
		console.error(err)
	}
}

function getHash(password: string) {
	const salt = process.env.PASSWORD_SALT!
	const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512')
	return hash.toString('hex')
}

function getToken(user: IAdmin, remember: boolean = true): string {
	const { _id, email, password } = user
	const expiry = remember ? undefined : { expiresIn: '24h' }
	const payload = { _id, email, hash: password.slice(-10) }
	// @ts-ignore
	const token = jwt.sign(payload, process.env.JWT_SECRET!, expiry)
	return token
}

function deleteFile(file: Express.Multer.File | string) {
	try {
		if (typeof file === 'string') {
			fs.unlinkSync(file)
			console.log(`File ${file} deleted!`)
		} else {
			fs.unlinkSync(file.path)
			console.log(`File ${file.filename} deleted!`)
		}
	} catch {}
}

async function uploadFile(file: Express.Multer.File | Buffer, cloudFilePath: string): Promise<boolean> {
	try {
		// @ts-ignore
		const fileBuffer = file instanceof Buffer ? file : await fs.promises.readFile(file.path)

		const command = new PutObjectCommand({
			Bucket: process.env.R2_BUCKET!,
			Key: cloudFilePath,
			Body: fileBuffer,
			ACL: 'public-read',
		})

		await config.S3.send(command)
		return true
	} catch (error) {
		console.log(error)
		return false
	}
}

async function deleteS3File(path: string, completeUrl = true) {
	if (completeUrl) {
		const initial = getS3FileUrl('')
		path = path.slice(initial.length)
	}
	const command = new DeleteObjectCommand({
		Bucket: process.env.R2_BUCKET!,
		Key: path,
	})

	try {
		await config.S3.send(command)
		console.log(`File deleted successfully.`)
	} catch (error) {
		console.log(error)
	}
}

async function copyS3File(source: string, destination: string, completeUrl = true) {
	try {
		if (completeUrl) {
			const initial = getS3FileUrl('')
			source = source.slice(initial.length)
			destination = destination.slice(initial.length)
		}
		const bucket = process.env.R2_BUCKET
		const command = new CopyObjectCommand({
			Bucket: bucket,
			CopySource: `/${bucket}/${source}`,
			Key: destination,
		})
		await config.S3.send(command)
		console.log(`File copied successfully.`)
	} catch (error) {
		console.log(error)
	}
}

async function renameS3File(source: string, destination: string, completeUrl = true) {
	try {
		if (source === destination) {
			return console.log(`File renamed successfully`)
		}
		await copyS3File(source, destination, completeUrl)
		await deleteS3File(source, completeUrl)
		console.log(`File renamed successfully`)
	} catch (error) {
		console.log(error)
	}
}

async function listS3Files(shortPath?: string, completeUrl = true) {
	interface FileObject {
		shortPath: string
		updatedAt: Date
		size: number
	}
	try {
		const command = new ListObjectsV2Command({
			Bucket: process.env.R2_BUCKET,
			Prefix: shortPath ?? '',
		})
		const response = await config.S3.send(command)
		const files: FileObject[] = response.Contents!.map((e) => ({
			shortPath: completeUrl ? getS3FileUrl(e.Key!) : e.Key!,
			updatedAt: e.LastModified!,
			size: e.Size!,
		}))
		return files
	} catch (error) {
		console.error(error)
	}
}

function getS3FileUrl(path: string) {
	return `https://${process.env.R2_BUCKET}.s3.${process.env.R2_REGION}.amazonaws.com/${path}`
}

function getRandomOtp(digits: number = 6): string {
	if (config.isDevelopment) {
		return '123456'
	}
	let otp = `${Math.random()}`.slice(-digits)
	return otp
}

async function sendGmail(email: string, subject: string, body?: string, html?: string, attachments?: EmailAttachment[]) {
	// if (config.isDevelopment) {
	// 	return
	// }
	try {
		const transporter = nodemailer.createTransport({
			service: 'gmail',
			auth: {
				user: process.env.GMAIL_ID,
				pass: process.env.GMAIL_PASSWORD,
			},
		})

		const info = await transporter.sendMail({
			from: process.env.GMAIL_ID,
			to: email,
			subject,
			text: body,
			html,
			attachments
		})

		return {
			ok: info.response.includes('250'),
			response: info.response,
		}
	} catch (error) {
		console.log(error)
		return { ok: false, response: 'server error' }
	}
}

async function sendPushNotification(
	fcmToken: string,
	title: string,
	body: string,
	data: any
) {
	try {
		data = JSON.stringify(data)
		const res = await constants.firebaseAdmin!.messaging().send({
			data: { title, body, data },
			token: fcmToken,
		})
		return res
	} catch (error) {
		console.log(error)
	}
}

function getFormattedCurrency(amount: number) {
	let locale = `en-US`
	const formattedCurrency = new Intl.NumberFormat(locale, {
		style: 'currency',
		currency: 'USD',
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	}).format(amount)
	return formattedCurrency
}

// console.log(getHash('abc'))

const helpers = {
	deleteOldFiles,
	getHash,
	getToken,
	deleteFile,
	uploadFile,
	deleteS3File,
	copyS3File,
	renameS3File,
	getS3FileUrl,
	listS3Files,
	getRandomOtp,
	sendGmail,
	sendPushNotification,
	getFormattedCurrency
}

export default helpers
