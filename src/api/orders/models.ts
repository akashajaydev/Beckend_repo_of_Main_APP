import { Schema, model, Document, Types } from 'mongoose'

/* ------------------------- USER DETAILS SUBDOC ------------------------- */

const UserDetailsSchema = new Schema(
	{
		name: {
			type: String,
			required: true,
		},
		email: {
			type: String,
			required: true,
		},
		phone: {
			type: String,
			required: true,
		},
		country: {
			type: String,
			enum: ['US', 'middle-east', 'CA', 'IN', 'EU', 'AU', 'UK', 'others'],
			required: true,
		},
		timezone: {
			type: Number,
			required: true,
		},
	},
	{ _id: false }
)

export interface IUserDetails {
	name: string
	email: string
	phone: string
	country: 'US' | 'middle-east' | 'CA' | 'IN' | 'EU' | 'AU' | 'UK' | 'others'
	timezone: number
}

/* ------------------------------ ORDER ------------------------------ */

const OrderSchema = new Schema(
	{
		_id: {
			type: Types.ObjectId,
			required: true,
		},

		userDetails: {
			type: UserDetailsSchema,
			required: true,
		},

		product: {
			type: Types.ObjectId,
			ref: 'Product',
			required: true,
		},

		task: {
			type: Types.ObjectId,
			ref: 'Task',
		},

		admin: {
			type: Types.ObjectId,
			ref: 'Admin',
		},

		date: {
			type: Date,
			required: true,
		},

		time: {
			type: String,
		},

		finalSchedule: {
			type: Date,
		},

		data: {
			type: Schema.Types.Mixed,
		},

		userComment: String,
		adminComment: String,

		paymentLink: {
			type: String,
			required: true,
		},

		stripeCheckoutId: {
			type: String,
			required: true,
		},

		refundAmount: {
			type: Number,
		},

		amount: {
			type: Number,
			required: true,
		},

		currency: {
			type: String,
			enum: ['USD', 'CAD', 'INR', 'EUR', 'AUD', 'GBP'],
			required: true,
		},

		paymentStatus: {
			type: String,
			enum: ['pending', 'success', 'failed', 'refunded'],
			required: true,
		},

		status: {
			type: String,
			enum: [
				'payment-pending',
				'payment-completed',
				'payment-failed',
				'payment-refunded',
				'task-assigned',
				'task-completed',
				'order-completed',
			],
			required: true,
		},

		files: [String],

		paymentCompletedAt: Date,
		paymentFailedAt: Date,
		paymentRefundedAt: Date,
		taskAssignedAt: Date,
		taskCompletedAt: Date,
		orderCompletedAt: Date,
	},
	{ versionKey: false, timestamps: true }
)

/* ------------------------------ INTERFACE ------------------------------ */

export interface IOrder extends Document {
	_id: Types.ObjectId
	userDetails: IUserDetails
	product: Types.ObjectId
	task?: Types.ObjectId
	admin?: Types.ObjectId
	date: Date
	time?: string
	finalSchedule?: Date
	data?: Record<string, any>
	userComment?: string
	adminComment?: string
	paymentLink: string
	stripeCheckoutId: string
	refundAmount?: number
	amount: number
	currency: 'USD' | 'CAD' | 'INR' | 'EUR' | 'AUD' | 'GBP'
	paymentStatus: 'pending' | 'success' | 'failed' | 'refunded'
	status:
		| 'payment-pending'
		| 'payment-completed'
		| 'payment-failed'
		| 'payment-refunded'
		| 'task-assigned'
		| 'task-completed'
		| 'order-completed'
	files?: string[]
	paymentCompletedAt?: Date
	paymentFailedAt?: Date
	paymentRefundedAt?: Date
	taskAssignedAt?: Date
	taskCompletedAt?: Date
	orderCompletedAt?: Date
	createdAt: Date
	updatedAt: Date
}

/* ------------------------------ MODEL ------------------------------ */

export const Order = model<IOrder>('Order', OrderSchema, 'orders')
