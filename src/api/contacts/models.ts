import { Schema, model, InferSchemaType, Document } from 'mongoose'

const ContactSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      match: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i
    },

    phone: {
      type: String,
      required: true
    },

    address:{
      type:String,
      require:true
    },

    description: {
      type: String,
    },


  },
  { versionKey: false, timestamps: true }
)

export type IContact = InferSchemaType<typeof ContactSchema> & Document
export const Contact = model<IContact>('Contact', ContactSchema, 'contacts')
