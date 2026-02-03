import { Schema, model, Document, Types } from 'mongoose'

/* ------------------------- PRICING SUBDOC ------------------------- */

const ProductPricingSchema = new Schema(
	{
		country: {
			type: String,
			enum: ['US', 'middle-east', 'CA', 'IN', 'EU', 'AU', 'UK'],
			required: true,
		},
		value: {
			type: Number,
			required: true,
		},
	},
	{ _id: false }
)

export interface IProductPricing {
	country: 'US' | 'middle-east' | 'CA' | 'IN' | 'EU' | 'AU' | 'UK'
	value: number
}

/* ------------------------------- PRODUCT ------------------------------- */

const ProductSchema = new Schema(
	{

		id: {
			type: String,
			required: true,
		},

		label: {
			type: String,
			required: true,
		},

		parent: {
			type: String,
			required: true,
		},

		root: {
			type: String,
			required: true,
		},

		minimumDelayInDays: {
			type: Number,
		},

		pricings: {
			type: [ProductPricingSchema],
			required: true,
		},

		photos: {
			type: [String],
      default:[]
		},
	},
	{ versionKey: false, timestamps: true }
)

/* ----------------------------- INTERFACE ----------------------------- */

export interface IProduct extends Document {
	_id: Types.ObjectId,
	id:string
	label: string
	parent: string
	root: string
	minimumDelayInDays?: number
	pricings: IProductPricing[]
	photos: string[]
	createdAt: Date
	updatedAt: Date
}

/* ------------------------------- MODEL ------------------------------- */

export const Product = model<IProduct>('Product', ProductSchema, 'products')
