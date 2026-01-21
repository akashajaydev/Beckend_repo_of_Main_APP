import { Request, Response } from 'express'
import { Admin, IAdmin } from './models'
import { Task } from '../tasks/models'
import helpers from '../../utils/helpers'

const projection = {
	password: 0,
	loggedinDevices: 0,
}

/* ----------------------------- GET /admins ----------------------------- */

async function getAdmins(req: Request, res: Response) {
	try {
		const currentAdmin = res.locals.admin as IAdmin

		const admins = await Admin.find(
			{ _id: { $ne: currentAdmin._id } },
			projection
		).sort({ createdAt: -1 })

		return res.json({ admins })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

/* -------------------------- GET /admin/profile -------------------------- */

async function getAdminProfile(req: Request, res: Response) {
	try {
		const admin = res.locals.admin as IAdmin

		return res.json({
			admin: {
				_id: admin._id,
				name: admin.name,
				email: admin.email,
				phone: admin.phone,
				role: admin.role,
				createdAt: admin.createdAt,
				updatedAt: admin.updatedAt,
			},
		})
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

/* --------------------------- PATCH /admins/:id -------------------------- */

async function patchAdmin(req: Request, res: Response) {
	try {
		const { id } = req.params
		const {
			name,
			email,
			phone,
			password,
			removeAllLoggedinDevices,
		} = req.body

		const admin = await Admin.findById(id)
		if (!admin) {
			return res.status(404).json({ message: 'admin not found' })
		}

		if (name) admin.name = name
		if (email) admin.email = email
		if (phone) admin.phone = phone

		if (password) {
			admin.password = helpers.getHash(password)
		}

		if (removeAllLoggedinDevices === true) {
			admin.loggedinDevices = []
		}

		await admin.save()

		return res.json({ message: 'Details updated successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

/* -------------------------- DELETE /admins/:id -------------------------- */

async function deleteAdmin(req: Request, res: Response) {
	try {
		const currentAdmin = res.locals.admin as IAdmin
		const { id } = req.params

		if (`${currentAdmin._id}` === id) {
			return res.status(400).json({
				message: 'You cannot delete your own account',
			})
		}

		const hasPendingTask = await Task.exists({
			admin: id,
			status: 'pending',
		})

		if (hasPendingTask) {
			return res.status(409).json({
				message: 'Cannot delete admin with pending tasks',
			})
		}

		const admin = await Admin.findByIdAndDelete(id)
		if (!admin) {
			return res.status(404).json({ message: 'admin not found' })
		}

		return res.json({ message: 'Account deleted successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

export default {
	getAdmins,
	getAdminProfile,
	patchAdmin,
	deleteAdmin,
}


// Admin.create({
// 	name:'rishika',
// 	email:"rrishikasaw@gmail.com",
// 	phone:"6204184005",
// 	password: helpers.getHash('rrishikasaw'),
// 	role:"super-admin",
// }).then(console.log)
