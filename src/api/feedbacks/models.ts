import { InferSchemaType, Schema, model, Document } from 'mongoose'

const FeedbackSchema = new Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true
		},
		email: {
			type: String,
			trim: true
		},
		feedback: {
			type: String,
			required: true,
			trim: true
		},
		status: {
			type: String,
			enum: ['pending', 'resolved', 'rejected'],
			default: 'pending'
		},
	},
	{ versionKey: false, timestamps: true }
)

export type IFeedback = InferSchemaType<typeof FeedbackSchema> & Document
export const Feedback = model<IFeedback>('Feedback', FeedbackSchema, 'feedbacks')
