import { Schema, model, Document } from 'mongoose'

/* ---------------------- WORKING HOURS SUBDOC ---------------------- */

const WorkingHoursSchema = new Schema(
	{
		start: {
			type: String, // HH:MM
			required: true,
		},
		end: {
			type: String, // HH:MM
			required: true,
		},
	},
	{ _id: false }
)

export interface IWorkingHours {
	start: string
	end: string
}

/* ------------------------------- MISC ------------------------------- */

const MiscSchema = new Schema(
	{
		_id: {
			type: String,
			required: true,
			enum: ['common'],
		},

		timezone: {
			type: Number,
			required: true,
		},

		workingHours: {
			type: [WorkingHoursSchema],
			required: true,
		},
	},
	{ versionKey: false, timestamps: true }
)

/* ----------------------------- INTERFACE ----------------------------- */

export interface IMisc extends Document {
	_id: 'common'
	timezone: number
	workingHours: IWorkingHours[]
	createdAt: Date
	updatedAt: Date
}

/* ------------------------------- MODEL ------------------------------- */

export const Misc = model<IMisc>('Misc', MiscSchema, 'misc')
