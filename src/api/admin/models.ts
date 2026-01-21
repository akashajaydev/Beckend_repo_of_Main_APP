import { Schema, model, Document, Types } from 'mongoose'

const LoginDeviceSchema = new Schema(
	{
		
		jwtHash: {
			type: String,
			required: true,
		},
		fcmToken: String,
	},
	{ versionKey: false, timestamps: true }
)

export interface ILoginDevice {
	jwtHash: string
	fcmToken?: string
}

const AdminSchema = new Schema(
	{
		
		name: {
			type: String,
			required: true,
		},
		email: {
			type: String,
			required: true,
			unique: true,
		},
		phone: {
			type: String,
			required: true,
		},
		password: {
			type: String,
			required: true,
		},
		role: {
			type: String,
			enum: ['super-admin' , 'admin:baba'],
			required: true,
		},
		otp: {
			type: String,
		},
		otpExpiry: {
			type: Date,
		},
		loggedinDevices: [LoginDeviceSchema],
	},
	{ versionKey: false, timestamps: true }
)

export interface IAdmin extends Document {
	_id: Types.ObjectId
	name: string
	email: string
	phone: string
	password: string
	role: 'super-admin' | 'admin:baba'
	loggedinDevices: ILoginDevice[]
	createdAt: Date
	updatedAt: Date
	otp?:string
	otpExpiry?:Date
}

export const Admin = model<IAdmin>('Admin', AdminSchema, 'admins')