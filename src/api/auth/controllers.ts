import { Request, Response } from 'express'
import helpers from '../../utils/helpers'

async function postLogin(req: Request, res: Response) {
	try {
		let { user: userId, password } = req.body
		const result = await helpers.fetchUser(userId);
		if('code' in result) {
			return res.status(result.code).json({message: result.message})
		}
		
		const {user} = result

		const hash = helpers.getHash(password)
		if (user.password !== hash) {
			return res.status(401).json({ message: 'authentication failed' })
		}

		const token = helpers.getToken(user)
		return res.json({ token })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function sendResetOtp(req: Request, res: Response) {
	try {
		let { user: userId } = req.body
		const result = await helpers.fetchUser(userId);
		if('code' in result) {
			return res.status(result.code).json({message: result.message})
		}
		const {user} = result

		const otp = helpers.getRandomOtp()
		user.otp = otp
		user.otpExpiry = new Date(new Date().getTime() + 15 * 60 * 1000)
		await user.save()

		await helpers.sendGmail(user.email, 'Reset OTP at Xtraszone', `OTP to reset your password at xtraszone.com is ${otp}`)
		return res.json({ message: 'OTP sent successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function checkResetOtp(req: Request, res: Response) {
	try {
		let { user: userId, otp } = req.body
		const result = await helpers.fetchUser(userId);
		if('code' in result) {
			return res.status(result.code).json({message: result.message})
		}
		const {user} = result
		if(!user.otp || !user.otpExpiry) {
			return res.status(404).json({message: 'OTP does not exist'})
		}

		if (user.otp !== otp) {
			return res.status(401).json({ message: 'OTP is invalid' })
		}

		if (user.otpExpiry < new Date()) {
			return res.status(410).json({ message: 'OTP expired' })
		}

		return res.json({ message: 'OTP is valid' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function resetPassword(req: Request, res: Response) {
	try {
		let { user: userId, otp, password } = req.body
		const result = await helpers.fetchUser(userId);
		if('code' in result) {
			return res.status(result.code).json({message: result.message})
		}
		const {user} = result

		if(!user.otp || !user.otpExpiry) {
			return res.status(404).json({message: 'OTP does not exist'})
		}

		if (user.otp !== otp) {
			return res.status(401).json({ message: 'OTP is invalid' })
		}

		if (user.otpExpiry < new Date()) {
			return res.status(410).json({ message: 'OTP expired' })
		}

		user.password = helpers.getHash(password)
		user.otp = undefined
		user.otpExpiry = undefined
		await user.save()

		const token = helpers.getToken(user)

		return res.json({ token, message: 'password reset successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

const controllers = {
	postLogin,
	sendResetOtp,
	checkResetOtp,
	resetPassword
}

export default controllers
