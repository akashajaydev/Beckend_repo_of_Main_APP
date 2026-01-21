import { Schema, model, Document, Types } from 'mongoose'

/* ------------------------- COMMENTS SUBDOC ------------------------- */

const TaskCommentSchema = new Schema(
	{
		by: {
			type: String,
			enum: ['super-admin', 'admin'],
			required: true,
		},
		comment: {
			type: String,
			required: true,
		},
	},
	{ _id: false }
)

export interface ITaskComment {
	by: 'super-admin' | 'admin'
	comment: string
}

/* --------------------------- FILES SUBDOC --------------------------- */

const TaskFileSchema = new Schema(
	{
		by: {
			type: String,
			enum: ['super-admin', 'admin'],
			required: true,
		},
		url: {
			type: String,
			required: true,
		},
		comment: String,
	},
	{ _id: false }
)

export interface ITaskFile {
	by: 'super-admin' | 'admin'
	url: string
	comment?: string
}

/* ------------------------------- TASK ------------------------------- */

const TaskSchema = new Schema(
	{
		_id: {
			type: Types.ObjectId,
			required: true,
		},

		order: {
			type: Types.ObjectId,
			ref: 'Order',
			required: true,
		},

		product: {
			type: Types.ObjectId,
			ref: 'Product',
			required: true,
		},

		data: {
			type: Schema.Types.Mixed,
		},

		admin: {
			type: Types.ObjectId,
			ref: 'Admin',
			required: true,
		},

		status: {
			type: String,
			enum: ['pending', 'completed', 'cancelled'],
			required: true,
		},

		userComment: String,

		comments: [TaskCommentSchema],

		files: [TaskFileSchema],

		completedAt: Date,
		cancelledAt: Date,
	},
	{ versionKey: false, timestamps: true }
)

/* ----------------------------- INTERFACE ----------------------------- */

export interface ITask extends Document {
	_id: Types.ObjectId
	order: Types.ObjectId
	product: Types.ObjectId
	data?: Record<string, any>
	admin: Types.ObjectId
	status: 'pending' | 'completed' | 'cancelled'
	userComment?: string
	comments: ITaskComment[]
	files: ITaskFile[]
	completedAt?: Date
	cancelledAt?: Date
	createdAt: Date
	updatedAt: Date
}

/* ------------------------------- MODEL ------------------------------- */

export const Task = model<ITask>('Task', TaskSchema, 'tasks')
