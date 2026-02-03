## Webhook commands for testing

- Make sure to login first

```cmd
./stripe login
```

- To start the webhook listener locally

```cmd
.\stripe.exe listen --events checkout.session.completed,checkout.session.expired --forward-to localhost:5000/api/orders/webhook
```

- To cancel a pending checkout

```cmd
.\stripe.exe checkout sessions expire id
```