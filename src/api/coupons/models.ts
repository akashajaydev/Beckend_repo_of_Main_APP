import { Schema, InferSchemaType, model, Document } from 'mongoose'

const CouponSchema = new Schema(
	{
		_id: {
			type: String,
			required: true,
      regex: /^[A-Z0-9_]{5,15}$/
		},
		discountType: {
			type: String,
			enum: ['percent', 'fixed'],
			required: true
		},
		discount: {
			type: Number,
			required: true
		},
		limit: Number,
		maxDiscount: Number,
		used: {
			type: Number,
			default: 0
		},
    active: {
      type: Boolean,
      default: true
    },
		comments: String,
		expiry: Date,
		minimumPurchase: Number
	},
	{ versionKey: false, timestamps: true }
)

export type ICoupon = InferSchemaType<typeof CouponSchema> & Document
export const Coupon = model<ICoupon>('Coupon', CouponSchema, 'coupons')
// export type ICoupon = InstanceType<typeof Coupon>
