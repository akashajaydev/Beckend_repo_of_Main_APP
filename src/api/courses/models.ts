import { InferSchemaType, Schema, model, Document } from 'mongoose'

const LectureSchema = new Schema(
	{
		_id: {
			type: String,
			required: true
		},
		title: {
			type: String,
			required: true,
			trim: true
		},
		description: {
			type: String,
			trim: true
		},
		video: String,
		resources: [String],
		preview: Boolean
	},
	{ versionKey: false }
)

const SectionSchema = new Schema(
	{
		_id: {
			type: String,
			required: true
		},
		title: {
			type: String,
			required: true,
			trim: true
		},
		description: {
			type: String,
			required: true,
			trim: true
		},
		lectures: [LectureSchema]
	},
	{ versionKey: false }
)

const CourseSchema = new Schema(
	{
		_id: {
			type: String,
			required: true,
		},
		title: {
			type: String,
			required: true,
			trim: true
		},
		subtitle: {
			type: String,
			required: true,
			trim: true
		},
		description: {
			type: String,
			required: true,
			trim: true
		},
		price: {
			type: Number,
			required: true,
			min: 0
		},
		sections: [SectionSchema],
		image: String,
		keywords: [String],
		published: Boolean
	},
	{ versionKey: false, timestamps: true }
)

export type ICourse = InferSchemaType<typeof CourseSchema> & Document
export const Course = model<ICourse>('Course', CourseSchema, 'courses')
