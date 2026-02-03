import { Schema, model, InferSchemaType, Document } from 'mongoose'

/**
 * Address Schema
 */
const AddressSchema = new Schema(
  {
    country: { type: String, required: true },
    city: { type: String, required: true },
    line1: { type: String, required: true },
    line2: { type: String },
    pin: { type: String, required: true }
  },
  { _id: false }
)

/**
 * Person Details Schema
 */
const PersonDetailsSchema = new Schema(
  {
    name: { type: String, required: true },
    age: { type: Number, required: true },
    photo: { type: String },
    address: { type: AddressSchema, required: true }
  },
  { _id: false }
)

/**
 * Main Booking Schema
 */
const BookingSchema = new Schema(
  {
    // Contact Info
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      trim: true,
      match: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i
    },

    phone: {
      type: String,
      required: true
    },

    // Meta Info
    country: {
      type: String,
      required: true
    },

    timezone: {
      type: Number,
      required: true
    },

    // Product & Schedule
    product: {
      type: String,
      required: true
    },

    date: {
      type: String,
      required: true
    },

    time: {
      type: String,
      required: true
    },

    // Extra Data
    data: {
      personDetails: {
        type: PersonDetailsSchema,
        required: true
      }
    },

    comments: {
      type: String
    },

    // Payment (optional, future-ready)
    totalAmount: {
      type: Number
    },

    finalAmount: {
      type: Number
    },

    status: {
      type: String,
      enum: ['pending', 'completed', 'cancelled'],
      default: 'pending'
    },

    stripeSessionId: {
      type: String
    },

    checkoutUrl: {
      type: String
    }
  },
  { versionKey: false, timestamps: true }
)

export type IBooking = InferSchemaType<typeof BookingSchema> & Document
export const Booking = model<IBooking>('Booking', BookingSchema, 'bookings')
