require('dotenv').config()

import express from 'express'
import morgan from 'morgan'
import cron from './src/utils/cron'
import constants from './src/utils/constants'
import colors from 'colors'
import config from './src/utils/config'
import scriptUploadProducts from './src/scripts/upload-products'

const app = express()
app.use(config.helmet)
app.use(morgan('dev'))
app.use(express.json())
app.use(express.static('public'))
app.use('uploads', express.static('uploads'))
app.use(config.cors)
app.use('/api', config.limiter)

// API routes
app.use('/api/admin', require('./src/api/admin/routes'))
app.use('/api/admin/auth', require('./src/api/auth/admin/routes'))
app.use('/api/admin/availabilities', require('./src/api/availabilities/admin/routes'))
app.use('/api/orders', require('./src/api/orders/routes'))
app.use('/api/admin/orders', require('./src/api/orders/admin/routes'))
app.use('/api/products', require('./src/api/products/routes'))
app.use('/api/admin/products', require('./src/api/products/admin/routes'))
app.use('/api/admin/tasks', require('./src/api/tasks/admin/routes'))

// error handler
app.use(config.errorHandler)
app.use(config.routeUnImplemented)

app.listen(process.env.PORT, async () => {
	console.log('INFO: '.green + 'Server started!')

	// connecting mongodb
	const client = await config.mongooseConnection
	constants.db = client.connection
	console.log('INFO: '.green + 'Atlas connected!')
	// scriptUploadProducts.execute()
	
})

constants.firebaseAdmin = config.firebaseAdmin
constants.cron = cron
constants.colors = colors
