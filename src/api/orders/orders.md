# APIs

## 🔐 GET `/admin/orders`

### Description

- Fetch orders as per pagination
- API only for `super-admin`

### Request Query

- **limit**: for setting per page limit, default `10`
- **page**: for setting per page page, default `1`

### Response Body

```json
{
  "orders": [
    {
      "_id": "65c2b1d8a4f0c9001a0o0001",
      "userDetails": {
        "name": "Aman Verma",
        "email": "aman.verma@gmail.com",
        "phone": "+91 9812345678",
        "country": "IN",
        "timezone": 5.5
      },
      "product": "65c1a9f0e12a4c001a9p0001",
      "date": "2025-01-15",
      "time": "14:30",
      "data": {},
      "userComment": "Need this done urgently",
      "paymentLink": "https://pay.example.com/checkout/abc123",
      "stripeCheckoutId": "cs_test_51NabcXYZ123",
      "amount": 2999,
      "currency": "INR",
      "paymentStatus": "pending",
      "status": "payment-pending",
      "createdAt": "2025-01-14T10:05:20.000Z",
      "updatedAt": "2025-01-14T10:05:20.000Z"
    },
    {
      "_id": "65c2b1d8a4f0c9001a0o0002",
      "userDetails": {
        "name": "Sarah Johnson",
        "email": "sarah.johnson@example.com",
        "phone": "+14155552671",
        "country": "US",
        "timezone": -8
      },
      "product": "65c1a9f0e12a4c001a9p0003",
      "task": "65c1a9f0e12a4c001a9d0002",
      "admin": "65b8f9c2a1d4e3f001a1b002",
      "date": "2025-01-12",
      "finalSchedule": "2025-01-13T18:00:00.000Z",
      "data": {},
      "userComment": "Please share the final report by email",
      "adminComment": "Task assigned and completed",
      "paymentLink": "https://pay.example.com/checkout/def456",
      "stripeCheckoutId": "cs_test_51NdefXYZ456",
      "amount": 199,
      "currency": "USD",
      "paymentStatus": "success",
      "status": "order-completed",
      "files": [
        "https://cdn.example.com/orders/files/report-final.pdf"
      ],
      "paymentCompletedAt": "2025-01-12T16:10:45.000Z",
      "taskAssignedAt": "2025-01-12T16:20:00.000Z",
      "taskCompletedAt": "2025-01-13T17:40:30.000Z",
      "orderCompletedAt": "2025-01-13T18:00:00.000Z",
      "createdAt": "2025-01-12T15:55:10.000Z",
      "updatedAt": "2025-01-13T18:00:00.000Z"
    }
  ],
  "count": 2
}
```

## 🌍 POST `/orders`

### Description

- API for user to create a new order
- If any order with this email/phone already exist, then don't create a new order instead return the existing order detail
- Push notify super admin that order is created
- Email notify super admin that order is created along with all the order details
- Email notify the user that order is created, along the with payment link and order ID
- Also save the backup of product in `data` field
- Create stripe checkout session, follow these docs:
  - https://docs.stripe.com/api/prices/create
  - https://docs.stripe.com/api/checkout/sessions/create

### Request Body

```json
{
  "name": "John Doe",
  "email": "john.doe@admin.com",
  "phone": "+91 9876543210",
  "country": "IN",
  "timezone": 5.5,
  "product": "aura-scan-single",
  "date": "2026-01-23",
  "time": "10:00",
  "data": {
    "personDetails": {
      "name": "John Doe",
      "age": 10,
      "photo": "",
      "address": {
        "country": "IN",
        "city": "Ranchi",
        "line1": "House 123, Rd No 3, Ranchi",
        "line2?": "Ranchi, JH",
        "pin": "829119"
      }
    }
  },
  "comments": "Please note that he is still a kid"
}
```

### Response Body

```json
{
  "message": "Order created successfully",
  "orderId": "695e242c9acf5255f8edf8e9",
  "paymentLink": "https://stripe.com/pay/aj7d6vc"
}
```

## 🌍 PUT `/orders/:id/files`

### Description

- Add files to an order
- If files already exist on this order, then reject the api
- Files can't be uploaded after 15 minutes of order creation

### Request Body (Form Data)

```json
{
  "files": (File | Image | Pdf | Word)[]
}
```

### Response Body

```json
{
  "message": "Order created successfully",
  "orderId": "695e242c9acf5255f8edf8e9",
  "paymentLink": "https://stripe.com/pay/aj7d6vc"
}
```

## 🔐 POST `/admin/orders/:id/schedule`

### Description

- Schedule the appointment for this order
- Only for `super-admin`
- Email notify the user about updated appointment
- Also update the Availability of the super-admin
- If that schedule is already reserved for other order, then reject with status code `409`

### Request Body

```json
{
  "schedule": "2026-01-23T100:00"
}
```

### Response Body

```json
{
  "message": "Appointment scheduled successfully"
}
```

## 🔐 POST `/admin/orders/:id/appoint-admin`

### Description

- Appoint an admin for this order
- Only for `super-admin`
- `admin` field must not be `super-admin`
- Order status must be `payment-completed`
- Create a `Task` for the admin
- Update the `task` in this order
- Update order status to `task-assigned` along with `taskAssignedAt` update
- Push Notify that Admin
- Email Notify that Admin

### Request Body

```json
{
  "admin": "695e242c9acf5255f8edf8e9",
  "comments": "Make sure to give proper time"
}
```

### Response Body

```json
{
  "message": "Admin appoint successfully"
}
```

## 🔐 POST `/admin/orders/:id/refund`

### Description

- Order status must be `payment-completed`
- Only for `super-admin`
- Update the order status to `payment-refunded` with `refundAmount` and `paymentRefundedAt`
- Also update the `payment` status to `refunded`
- Remove the scheduled appointment
- `refundAmount` must be less than or equal to total amount
- Email Notify the User
- Refund the amount from stripe, follow the docs:
  - https://docs.stripe.com/api/checkout/sessions/object
  - https://docs.stripe.com/api/payment_intents/object
  - https://docs.stripe.com/api/charges/object
  - https://docs.stripe.com/api/refunds/create

### Request Body

```json
{
  "refundAmount": 456,
  "comments": "User wants refund, so refunding full amount"
}
```

### Response Body

```json
{
  "message": "Payment refunded successfully"
}
```

## 🔐 POST `/admin/orders/:id/complete`

### Description

- Complete the order
- Only for `super-admin`
- Order status must be `task-completed`
- Update the order status to `order-completed` with `orderCompletedAt`
- Email notify the user along with `finalComments`

### Request Body

```json
{
  "finalComments": "All completed quickly"
}
```

### Response Body

```json
{
  "message": "Order completed successfully"
}
```

## 🌍 POST `/orders/payments/webhook`

### Description

- When the payment is completed or failed
- Instead of depending on payload, refetch from again from stripe server
- Fetch the stripe payment details
- Update the order status to `payment-completed` or `payment-failed` along with `paymentCompletedAt`/`paymentFailedAt`
- Also update the payment status to `success`/`failed`
- Email notify user
- Push notify super admin
- Email notify super admin
- More Stripe Info at:
  - https://docs.stripe.com/api/events/types#event_types-checkout.session.completed
  - https://docs.stripe.com/api/events/object
  - https://docs.stripe.com/api/checkout/sessions/object

### Request Body

```json
{
  "id": "evt_1NG8Du2eZvKYlo2CUI79vXWy",
  "object": "event",
  "api_version": "2019-02-19",
  "created": 1686089970,
  "data": {
    "object": {
      "id": "cs_test_a11YYufWQzNY63zpQ6QSNRQhkUpVph4WRmzW0zWJO2znZKdVujZ0N0S22u",
      "object": "checkout.session",
      "after_expiration": null,
      "allow_promotion_codes": null,
      "amount_subtotal": 2198,
      "amount_total": 2198,
      "automatic_tax": {
        "enabled": false,
        "liability": null,
        "status": null
      },
      "billing_address_collection": null,
      "cancel_url": null,
      "client_reference_id": null,
      "consent": null,
      "consent_collection": null,
      "created": 1679600215,
      "currency": "usd",
      "custom_fields": [],
      "custom_text": {
        "shipping_address": null,
        "submit": null
      },
      "customer": null,
      "customer_creation": "if_required",
      "customer_details": null,
      "customer_email": null,
      "expires_at": 1679686615,
      "invoice": null,
      "invoice_creation": {
        "enabled": false,
        "invoice_data": {
          "account_tax_ids": null,
          "custom_fields": null,
          "description": null,
          "footer": null,
          "issuer": null,
          "metadata": {},
          "rendering_options": null
        }
      },
      "livemode": false,
      "locale": null,
      "metadata": {},
      "mode": "payment",
      "payment_intent": null,
      "payment_link": null,
      "payment_method_collection": "always",
      "payment_method_options": {},
      "payment_method_types": [
        "card"
      ],
      "payment_status": "unpaid",
      "phone_number_collection": {
        "enabled": false
      },
      "recovered_from": null,
      "setup_intent": null,
      "shipping_address_collection": null,
      "shipping_cost": null,
      "shipping_details": null,
      "shipping_options": [],
      "status": "open",
      "submit_type": null,
      "subscription": null,
      "success_url": "https://example.com/success",
      "total_details": {
        "amount_discount": 0,
        "amount_shipping": 0,
        "amount_tax": 0
      },
      "url": "https://checkout.stripe.com/c/pay/cs_test_a11YYufWQzNY63zpQ6QSNRQhkUpVph4WRmzW0zWJO2znZKdVujZ0N0S22u#fidkdWxOYHwnPyd1blpxYHZxWjA0SDdPUW5JbmFMck1wMmx9N2BLZjFEfGRUNWhqTmJ%2FM2F8bUA2SDRySkFdUV81T1BSV0YxcWJcTUJcYW5rSzN3dzBLPUE0TzRKTTxzNFBjPWZEX1NKSkxpNTVjRjN8VHE0YicpJ2N3amhWYHdzYHcnP3F3cGApJ2lkfGpwcVF8dWAnPyd2bGtiaWBabHFgaCcpJ2BrZGdpYFVpZGZgbWppYWB3dic%2FcXdwYHgl"
    }
  },
  "livemode": false,
  "pending_webhooks": 0,
  "request": {
    "id": null,
    "idempotency_key": null
  },
  "type": "checkout.session.completed | checkout.session.expired"
}
```

### Response Body

```json
{
  "message": "done"
}
```