import { type IBooking, Booking } from './models'
import { Request, Response } from 'express'

export async function postBooking(req: Request, res: Response) {
  try {
    const {
      name,
      email,
      phone,
      country,
      timezone,
      product,
      date,
      time,
      data,
      comments
    } = req.body


    // 2️⃣ Get product price (example)
    const PRODUCT_PRICES: Record<string, number> = {
      'aura-scan-single': 4999,
      'aura-scan-premium': 8999
    }

    const totalAmount = PRODUCT_PRICES[product]

    if (!totalAmount) {
      return res.status(400).json({ message: 'Invalid product' })
    }

    const finalAmount = totalAmount

    // 3️⃣ Create booking
    const booking = new Booking({
      name,
      email,
      phone,
      country,
      timezone,
      product,
      date,
      time,
      data,
      comments,
      totalAmount,
      finalAmount
    })

    // 4️⃣ Free booking flow
    if (finalAmount === 0) {
      booking.status = 'completed'
      await booking.save()

      return res.status(201).json({ booking })
    }

    // 5️⃣ Stripe checkout
    const stripe = config.stripe!
    const frontend =
      config.isDevelopment
        ? process.env.FRONTEND_DEV
        : process.env.FRONTEND_PROD

    const stripeProduct = await stripe.products.create({
      name: product,
      shippable: false
    })

    const stripePrice = await stripe.prices.create({
      product: stripeProduct.id,
      unit_amount: finalAmount * 100,
      currency: 'usd'
    })

    const session = await stripe.checkout.sessions.create({
      customer_email: email,
      line_items: [
        {
          price: stripePrice.id,
          quantity: 1
        }
      ],
      mode: 'payment',
      metadata: {
        bookingId: `${booking._id}`,
        product
      },
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      success_url: `${frontend}/booking/success`,
      cancel_url: `${frontend}/booking/cancelled`
    })

    booking.stripeSessionId = session.id
    booking.checkoutUrl = session.url
    await booking.save()

    return res.status(201).json({ booking })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: 'Server error' })
  }
}