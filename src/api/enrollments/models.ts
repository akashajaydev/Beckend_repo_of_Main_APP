import { InferSchemaType, Schema, model, Document } from 'mongoose'

const EnrollmentSchema = new Schema(
	{
		course: {
      type: String,
      required: true,
      ref: 'Course'
    },
    user: {
      type: String,
      required: true,
      ref: 'User'
    },
    order: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'Order'
    },
	},
	{ versionKey: false, timestamps: true }
)

export type IEnrollment = InferSchemaType<typeof EnrollmentSchema> & Document
export const Enrollment = model<IEnrollment>('Enrollment', EnrollmentSchema, 'enrollments')
