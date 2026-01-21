import rateLimit from 'express-rate-limit'
import _cors from 'cors'
import _helmet from 'helmet'
import { Request, Response, NextFunction } from 'express'
import { MulterError } from 'multer'
import firebaseAccount from '../../firebase.json'
import { connect } from 'mongoose'
import firebaseAdmin, { ServiceAccount } from 'firebase-admin'
import { S3Client } from '@aws-sdk/client-s3'
import Stripe from 'stripe'

const limiter = rateLimit({
	windowMs: 10 * 60 * 1000, // 10 minutes
	max: 100,
	handler: (_req, res) => res.status(429).json({ message: 'Too many requests' }),
})

// environment
const environment = process.env.NODE_ENV as 'development' | 'production'
const isProduction = environment === 'production'
const isDevelopment = environment === 'development'

// cors
const corsValue = isProduction ? { origin: [process.env.FRONTEND_HOST!] } : undefined
const cors = _cors(corsValue)

// helmet
const helmet = _helmet({ contentSecurityPolicy: false })

// error handler
const errorHandler = (error: any, _req: Request, res: Response, _next: NextFunction) => {
	console.log(error)
	if (!(error instanceof MulterError)) {
		return res.status(500).json({ message: 'server error' })
	}
	if (error.code === 'LIMIT_FILE_SIZE') {
		return res.status(413).json({ message: 'file size too large' })
	}
	return res.status(400).json({ message: error.message })
}

// route not found
const routeUnImplemented = (_: Request, res: Response) => res.status(405).json({message: 'route not implemented'})

// mongoose connection
const mongooseConnection = connect(process.env.MONGO_URL!, {
  dbName: process.env.DATABASE!,
})

// firebase admin
firebaseAdmin.initializeApp({
	credential: firebaseAdmin.credential.cert(firebaseAccount as ServiceAccount),
})

const S3 = new S3Client({
	region: process.env.R2_REGION!,
	credentials: {
		accessKeyId: process.env.R2_ACCESS_KEY_ID!,
		secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
	},
})

const stripe = new Stripe(isProduction ? process.env.STRIPE_LIVE_SECRET_KEY! : process.env.STRIPE_TEST_SECRET_KEY!)


const config = {
  limiter,
  cors,
  helmet,
  isDevelopment,
  isProduction,
  errorHandler,
  routeUnImplemented,
  mongooseConnection,
  firebaseAdmin,
  S3,
	stripe,
}

export default config