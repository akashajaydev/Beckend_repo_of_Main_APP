# APIs

## 🔐 POST `/admin/auth/register`

### Description

- Used for registering an admin
- Works only for `super-admin`

### Request Body

```json
{
  "name": "John Doe",
  "email": "john.doe@admin.com",
  "phone": "+91 9876543210",
  "password": "123456",
  "role": "admin:baba"
}
```

### Response Body

```json
{
  "message": "Admin registered successfully"
}
```

## 🌍 POST `/admin/auth/login`

### Description

- Used for login and returns token
- Works for both `admin` and `super-admin`

### Request Body

```json
{
  "email": "john.doe@admin.com",
  "password": "123456",
  "fcmToken?": "dummy-token-abc1234"
}
```

## 🌍 POST `/admin/auth/forget-password`

### Description

- This will send reset otp on email
- Works for both `admin` and `super-admin`

### Request Body

```json
{
  "email": "john.doe@admin.com"
}
```

### Response Body

```json
{
  "message": "OTP sent successfully"
}
```

## 🌍 POST `/admin/auth/reset-password`

### Description

- Used for reset password
- Works for both `admin` and `super-admin`

### Request Body

```json
{
  "email": "john.doe@admin.com",
  "otp": "1234",
  "newPassword": "123456"
}
```

### Response Body

```json
{
  "message": "Password updated successfully"
}
```