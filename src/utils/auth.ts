import jwt from 'jsonwebtoken'
import { Request, Response, NextFunction } from 'express'
import { Admin, IAdmin } from '../api/admin/models'

interface AdminPayload {
	_id: string
	email: string
	jwtHash: string
}

async function authorizeAdminBase(
	req: Request,
	res: Response,
	next: NextFunction
) {
	try {
		const { authorization } = req.headers

		if (!authorization || !authorization.startsWith('Bearer ')) {
			return res.status(401).json({ message: 'authorization failed' })
		}

		const token = authorization.substring('Bearer '.length)

		const { _id, email, jwtHash } = jwt.verify(
			token,
			process.env.JWT_SECRET!
		) as AdminPayload

		const admin = await Admin.findOne({ _id, email })

		if (!admin) {
			return res.status(404).json({ message: 'admin not found' })
		}

		const device = admin.loggedinDevices.find(
			d => d.jwtHash === jwtHash
		)

		if (!device) {
			return res.status(401).json({ message: 'authorization failed' })
		}

		res.locals.admin = admin
		return next()
	} catch (error) {
		console.error(error)
		return res.status(401).json({ message: 'authorization failed' })
	}
}

export async function authorizeSuperAdmin(
	req: Request,
	res: Response,
	next: NextFunction
) {
	await authorizeAdminBase(req, res, () => {
		const admin = res.locals.admin as IAdmin

		if (admin.role !== 'super-admin') {
			return res.status(403).json({ message: 'access denied' })
		}

		return next()
	})
}

export async function authorizeAdminAndSuperAdmin(
	req: Request,
	res: Response,
	next: NextFunction
) {
	await authorizeAdminBase(req, res, () => {
		const admin = res.locals.admin as IAdmin

		if (admin.role !== 'super-admin' && !admin.role.startsWith('admin:')) {
			return res.status(403).json({ message: 'access denied' })
		}

		return next()
	})
}

export function authorizeSpecificAdmin(role: IAdmin['role']) {
	return async function (
		req: Request,
		res: Response,
		next: NextFunction
	) {
		await authorizeAdminBase(req, res, () => {
			const admin = res.locals.admin as IAdmin

			if (admin.role !== role) {
				return res.status(403).json({ message: 'access denied' })
			}

			return next()
		})
	}
}


const auth = {
	authorizeSuperAdmin,
	authorizeAdminAndSuperAdmin,
	authorizeSpecificAdmin
}

export default auth
