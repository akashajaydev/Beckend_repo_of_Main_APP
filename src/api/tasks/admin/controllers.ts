import { Request, Response } from 'express'
import { Task } from '../models'
import { Order } from '../../orders/models'
import { Admin } from '../../admin/models'
import services from '../../../utils/services'
import helpers from '../../../utils/helpers'

function getOtherAdminId(task: any, currentAdmin: any) {
	// if super-admin → notify task admin
	if (currentAdmin.role === 'super-admin') {
		return task.admin?.toString()
	}

	// if admin → notify super-admin
	return null
}

async function getAdminTasks(req: Request, res: Response) {
	try {
		const admin = res.locals.user
		let { limit = '10', page = '1', admin: adminId } = req.query as any

		limit = +limit
		page = +page

		const match: any = {}

		if (admin.role !== 'super-admin') {
			match.admin = admin._id
		} else if (adminId) {
			match.admin = adminId
		}

		const tasks = await Task.find(match)
			.sort({ createdAt: -1 })
			.skip((page - 1) * limit)
			.limit(limit)

		const count = await Task.countDocuments(match)

		return res.json({ tasks, count })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function postTaskComment(req: Request, res: Response) {
	try {
		const admin = res.locals.user
		const { id } = req.params
		const { comment } = req.body

		const task = await Task.findById(id)
		if (!task || task.status !== 'pending') {
			return res.status(400).json({ message: 'invalid task state' })
		}

		task.comments.push({
			by: admin.role === 'super-admin' ? 'super-admin' : 'admin',
			comment,
		})

		await task.save()

		const otherAdminId =
			admin.role === 'super-admin'
				? task.admin
				: (await Admin.findOne({ role: 'super-admin' }))?._id

		if (otherAdminId) {
			await services.notifyOtherAdmin({
				currentAdminId: admin._id,
				otherAdminId: `${otherAdminId}`,
				title: 'New Task Comment',
				message: comment,
				data: { taskId: task._id },
			})
		}

		return res.json({ comments: task.comments })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function putTaskFiles(req: Request, res: Response) {
	try {
		const admin = res.locals.user
		const { id } = req.params
		const { comment } = req.body
		const files = req.files as Express.Multer.File[]

		const task = await Task.findById(id)
		if (!task || task.status !== 'pending') {
			return res.status(400).json({ message: 'invalid task state' })
		}

		for (const file of files) {
			const cloudPath = `tasks/${task._id}/${file.filename}`

			const uploaded = await helpers.uploadFile(file, cloudPath)
			if (!uploaded) {
				return res.status(500).json({ message: 'file upload failed' })
			}

			// cleanup local file
			helpers.deleteFile(file)

			task.files.push({
				by: admin.role === 'super-admin' ? 'super-admin' : 'admin',
				url: helpers.getS3FileUrl(cloudPath),
				comment,
			})
		}

		await task.save()

		const otherAdminId =
			admin.role === 'super-admin'
				? task.admin
				: (await Admin.findOne({ role: 'super-admin' }))?._id

		if (otherAdminId) {
			await services.notifyOtherAdmin({
				currentAdminId: admin._id,
				otherAdminId: `${otherAdminId}`,
				title: 'Task Files Added',
				message: 'Files were added to a task',
				data: { taskId: task._id },
			})
		}

		return res.json({ files: task.files.at(-1) })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function completeTask(req: Request, res: Response) {
	try {
		const admin = res.locals.user
		const { id } = req.params
		const { comment } = req.body

		const task = await Task.findById(id)
		if (!task || task.status !== 'pending') {
			return res.status(400).json({ message: 'invalid task state' })
		}

		task.status = 'completed'
		task.completedAt = new Date()

		if (comment) {
			task.comments.push({
				by: admin.role === 'super-admin' ? 'super-admin' : 'admin',
				comment,
			})
		}

		await task.save()

		await Order.findByIdAndUpdate(task.order, {
			status: 'task-completed',
			taskCompletedAt: new Date(),
		})

		const otherAdminId =
			admin.role === 'super-admin'
				? task.admin
				: (await Admin.findOne({ role: 'super-admin' }))?._id

		if (otherAdminId) {
			await services.notifyOtherAdmin({
				currentAdminId: admin._id,
				otherAdminId: `${otherAdminId}`,
				title: 'Task Completed',
				message: comment ?? 'Task completed successfully',
				data: { taskId: task._id },
			})
		}

		return res.json({ message: 'Task completed successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

async function cancelTask(req: Request, res: Response) {
	try {
		const admin = res.locals.user
		const { id } = req.params
		const { comment } = req.body

		const task = await Task.findById(id)
		if (!task || task.status !== 'pending') {
			return res.status(400).json({ message: 'invalid task state' })
		}

		task.status = 'cancelled'
		task.cancelledAt = new Date()

		if (comment) {
			task.comments.push({
				by: admin.role === 'super-admin' ? 'super-admin' : 'admin',
				comment,
			})
		}

		await task.save()

		await Order.findByIdAndUpdate(task.order, {
			status: 'payment-completed',
			$unset: { task: 1 },
		})

		const otherAdminId =
			admin.role === 'super-admin'
				? task.admin
				: (await Admin.findOne({ role: 'super-admin' }))?._id

		if (otherAdminId) {
			await services.notifyOtherAdmin({
				currentAdminId: admin._id,
				otherAdminId: `${otherAdminId}`,
				title: 'Task Cancelled',
				message: comment ?? 'Task was cancelled',
				data: { taskId: task._id },
			})
		}

		return res.json({ message: 'Task cancelled successfully' })
	} catch (error) {
		console.log(error)
		return res.status(500).json({ message: 'server error' })
	}
}

export default {
	getAdminTasks,
	postTaskComment,
	putTaskFiles,
	completeTask,
	cancelTask,
}
