# APIs

## 🔐 GET `/admin/tasks`

### Description

- Fetch tasks as per pagination
- API for both `super-admin` and `admin`
- `admin` query is only for `super-admin`
- For regular Admins return all tasks of that admin only
- For Super Admin:
  - return all tasks
  - if `admin` filter is there then return only admin tasks

### Request Query

- **limit**: for setting per page limit, default `10`
- **page**: for setting per page page, default `1`
- **admin**: optional, the id of the admin

### Response Body

```json
{
  "tasks": [
    {
      "_id": "65c1a9f0e12a4c001a9d0001",
      "order": "65c1a9f0e12a4c001a9o0001",
      "product": "65c1a9f0e12a4c001a9p0001",
      "data": {
        "priority": "high",
        "deliveryType": "express",
        "customNotes": "Handle with care"
      },
      "admin": "65b8f9c2a1d4e3f001a1b001",
      "status": "pending",
      "userComment": "Please complete this as soon as possible",
      "comments": [
        {
          "by": "admin",
          "comment": "Task received and queued"
        }
      ],
      "files": [
        {
          "by": "admin",
          "comment": "Initial reference document",
          "url": "https://cdn.example.com/tasks/files/ref-doc-1.pdf"
        }
      ],
      "createdAt": "2025-01-10T08:30:00.000Z",
      "updatedAt": "2025-01-10T08:30:00.000Z"
    },
    {
      "_id": "65c1a9f0e12a4c001a9d0002",
      "order": "65c1a9f0e12a4c001a9o0002",
      "product": "65c1a9f0e12a4c001a9p0003",
      "admin": "65b8f9c2a1d4e3f001a1b002",
      "status": "completed",
      "comments": [
        {
          "by": "super-admin",
          "comment": "Reviewed and approved"
        },
        {
          "by": "admin",
          "comment": "Task completed successfully"
        }
      ],
      "files": [
        {
          "by": "admin",
          "url": "https://cdn.example.com/tasks/files/final-output.zip"
        }
      ],
      "completedAt": "2025-01-12T14:45:20.000Z",
      "createdAt": "2025-01-09T11:15:10.000Z",
      "updatedAt": "2025-01-12T14:45:20.000Z"
    }
  ],
  "count": 2
}
```

## 🔐 POST `/admin/tasks/:id/comment`

### Description

- Add comment to an task
- API for both `super-admin` and `admin`
- Task status must be `pending`
- push notify the other `admin`

### Request Body

```json
{
  "comment": "I have added the photo of the user"
}
```

### Response Body

```json
{
  "comments": [
    {
      "by": "super-admin",
      "comment": "I have added the photo of the user"
    }
  ],
}
```

## 🔐 PUT `/admin/tasks/:id/files`

### Description

- Add files to an task
- API for both `super-admin` and `admin`
- Task status must be `pending`
- Push notify the other `admin`

### Request Body (Form Data)

```json
{
  "files": (File | Image | Pdf | Word)[],
  "comment?": "Photo of user"
}
```

### Response Body

```json
{
  "files": {
    "by": "admin",
    "url": "https://cdn.example.com/tasks/files/final-output.jpg",
    "comment": "Photo of user"
  }
}
```

## 🔐 POST `/admin/admin/tasks/:id/complete`

### Description

- Complete the task
- Update `status` and `completedAt`
- Previous task status must be `pending`
- API for both `super-admin` and `admin`
- If any comment is there, add it in task comments
- Email notify the other admin along with `comment`
- Push notify the other admin along with `comment`
- Also update the order `status` to `task-completed` and set the field `taskCompletedAt`

### Request Body

```json
{
  "comment?": "All done"
}
```

### Response Body

```json
{
  "message": "Task completed successfully"
}
```

## 🔐 POST `/admin/admin/tasks/:id/cancel`

### Description

- Cancel the task
- Update `status` and `cancelledAt`
- Previous task status must be `pending`
- API for both `super-admin` and `admin`
- If any comment is there, add it in task comments
- Email notify the other admin along with `comment`
- Push notify the other admin along with `comment`
- Also update the order `status` to `payment-completed`
- Remove the `task` field from order

### Request Body

```json
{
  "comment?": "I can't do it"
}
```

### Response Body

```json
{
  "message": "Task cancelled successfully"
}
```
