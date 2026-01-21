# APIs

## 🔐 GET `/admins`

### Description

- Fetch all admins at once
- Only for `super-admin`
- Don't return the current admin

### Response Body

```json
{
  "admins": [
    {
      "_id": "65b8f9c2a1d4e3f001a1b001",
      "name": "Ravi Raj",
      "email": "ravi.raj@admin.com",
      "phone": "+91 9876543210",
      "role": "admin:baba",
      "createdAt": "2025-01-01T10:15:30.000Z",
      "updatedAt": "2025-01-05T18:40:12.000Z"
    },
    {
      "_id": "65b8f9c2a1d4e3f001a1b002",
      "name": "Admin Baba",
      "email": "adminbaba@admin.com",
      "phone": "+91 8888777766",
      "role": "admin:baba",
      "createdAt": "2025-01-02T09:00:00.000Z",
      "updatedAt": "2025-01-06T12:20:45.000Z"
    }
  ]
}
```

## 🔐 GET `/admin/profile`

### Description

- Return profile details
- Works for both `super-admin` and `admin`

### Response Body

```json
{
  "admin": {
    "_id": "65b8f9c2a1d4e3f001a1b001",
    "name": "John Doe",
    "email": "john.doe@admin.com",
    "phone": "+919876543210",
    "role": "super-admin",
    "createdAt": "2025-01-01T10:15:30.000Z",
    "updatedAt": "2025-01-05T18:40:12.000Z"
  }
}
```

## 🔐 PATCH `/admins/:id`

### Description

- Update admin details
- Only for `super-admin`
- If `removeAllLoggedinDevices` is true, then clear all `loggedinDevices`

### Request Body

```json
{
  "name?": "John Doe",
  "email?": "john.doe@gmail.com",
  "phone?": "+91 1234567890",
  "password?": "123456",
  "removeAllLoggedinDevices?": true
}
```

### Response Body

```json
{
  "message": "Details updated successfully"
}
```

## 🔐 DELETE `/admins/:id`

### Description

- Delete the admin details
- Only for `super-admin`
- `id` can't be his own ID
- If a pending task already exist, then fail the api

### Response Body

```json
{
  "message": "Account deleted successfully"
}
```
