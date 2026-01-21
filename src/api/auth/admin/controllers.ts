import { Request, Response } from 'express'
import { Admin } from '../../admin/models'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { Types } from 'mongoose'
import helpers from '../../../utils/helpers'

/* ---------------------- POST /admin/auth/register ---------------------- */

async function postRegister(req: Request, res: Response) {
	try {
		const { name, email, phone, password, role } = req.body

		const exists = await Admin.exists({ email })
		if (exists) {
			return res.status(409).json({ message: 'Admin already exists' })
		}

		const admin = new Admin({
			name,
			email,
			phone,
			password: helpers.getHash(password),
			role,
			loggedinDevices: [],
		})

		await admin.save()

		return res.status(201).json({ message: 'Admin registered successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

/* ------------------------- POST /admin/auth/login ------------------------- */

async function postLogin(req: Request, res: Response) {
	try {
		const { email, password, fcmToken } = req.body

		const admin = await Admin.findOne({ email })
		if (!admin) {
			return res.status(401).json({ message: 'invalid credentials' })
		}

		const passwordHash =  helpers.getHash(password)
		if (passwordHash !== admin.password) {
			return res.status(401).json({ message: 'invalid credentials' })
		}

		const jwtHash = crypto.randomBytes(16).toString('hex')

		admin.loggedinDevices.push({
			jwtHash,
			fcmToken,
		})

		await admin.save()

		const token = jwt.sign(
			{
				_id: admin._id,
				email: admin.email,
				jwtHash,
			},
			process.env.JWT_SECRET!,
			{ expiresIn: '30d' }
		)

		return res.json({ token })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

/* ------------------ POST /admin/auth/forget-password ------------------ */

async function postForgetPassword(req: Request, res: Response) {
	try {
		const { email } = req.body

		const admin = await Admin.findOne({ email })
		if (!admin) {
			return res.json({ message: 'OTP sent successfully' }) // no user leak
		}

		const otp = Math.floor(1000 + Math.random() * 9000).toString()

		// ⚠ store OTP (in DB / Redis / memory – implementation choice)
		admin.otp = otp
		const now  = new Date()
		now.setMinutes(now.getMinutes()+ 5)
		admin.otpExpiry =  now 
		await admin.save()

		// send email
		const subject = 'Reset your password'
		const body = `Your password reset OTP is ${otp}. This OTP is valid for a limited time.`
		await helpers.sendGmail(email, subject, body)

		return res.json({ message: 'OTP sent successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

/* ------------------ POST /admin/auth/reset-password ------------------ */

async function postResetPassword(req: Request, res: Response) {
	try {
		const { email, otp, newPassword } = req.body

		const admin = await Admin.findOne({ email })
		if (!admin || !admin.otp || !admin.otpExpiry || admin.otp !== otp || admin.otpExpiry < new Date()) {
			return res.status(403).json({ message: 'invalid otp' })
		}

		admin.password =  helpers.getHash(newPassword)
		admin.otp =  undefined
		admin.otpExpiry =  undefined
		admin.loggedinDevices = [] // force logout everywhere

		await admin.save()

		return res.json({ message: 'Password updated successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

export default {
	postRegister,
	postLogin,
	postForgetPassword,
	postResetPassword,
}
