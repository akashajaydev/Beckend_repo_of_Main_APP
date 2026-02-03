import { Schema, model, InferSchemaType, Document } from 'mongoose'

const UserSchema = new Schema(
	{
		_id: {
			type: String, // username
			required: true,
		},
		name: {
			type: String,
			required: true,
      trim: true,
		},
		age: {
			type: Number,
			required: true,
			min: 10,
			max: 100,
			validate: {
				validator: (v: number) => Number.isInteger(v) && v > 0,
				message: 'Age must be a natural number',
			},
		},
		email: {
			type: String,
			required: true,
			unique: true,
			match: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i
		},
		emailVerified: Boolean,
		password: {
			type: String,
			required: true,
		},
    photo: String,
    otp: String,
    otpExpiry: Date,
    disabledTill: Date,
    terminated: Boolean
	},
	{ versionKey: false, timestamps: true }
)

export type IUser = InferSchemaType<typeof UserSchema> & Document
export const User = model<IUser>('User', UserSchema, 'users')

