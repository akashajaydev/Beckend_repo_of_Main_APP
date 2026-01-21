import { Schema, model, Document, Types } from 'mongoose'

/* ------------------------- TIMING SUBDOC ------------------------- */

const AvailabilityTimingSchema = new Schema(
	{
		start: {
			type: String, // HH:MM
			required: true,
		},
		end: {
			type: String, // HH:MM
			required: true,
		},
		unavailable: {
			type: Boolean,
			default: false,
		},
		order: {
			type: Types.ObjectId,
			ref: 'Order',
		},
	},
	{ _id: false }
)

export interface IAvailabilityTiming {
	start: string
	end: string
	unavailable?: boolean
	order?: Types.ObjectId
}

/* ----------------------------- AVAILABILITY ----------------------------- */

const AvailabilitySchema = new Schema(
	{
		_id: {
			type: String, // YYYY-MM-DD
			required: true,
		},

		date: {
			type: Date, // YYYY-MM-DD
			required: true,
		},

		timings: {
			type: [AvailabilityTimingSchema],
			required: true,
		},
	},
	{ versionKey: false, timestamps: true }
)

/* ------------------------------ INTERFACE ------------------------------ */

export interface IAvailability extends Document {
	_id: string // YYYY-MM-DD
	date: Date
	timings: IAvailabilityTiming[]
	createdAt: Date
	updatedAt: Date
}

/* ------------------------------- MODEL ------------------------------- */

export const Availability = model<IAvailability>(
	'Availability',
	AvailabilitySchema,
	'availabilities'
)
