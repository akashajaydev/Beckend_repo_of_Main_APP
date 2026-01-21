# APIs

## 🌍 GET `/products`

### Description

- Fetch products as per pagination

### Request Query

- **limit**: for setting per page limit, default `10`
- **page**: for setting per page page, default `1`

### Response Body

```json
{
  "products": [
    {
      "_id": "aura-scan-single",
      "label": "Aura Scan Single Person",
      "parent": "Aura Scan",
      "root": "Aura Scan",
      "minimumDelayInDays": 3,
      "pricings": [
        {
          "country": "US",
          "value": 111
        },
        {
          "country": "middle-east",
          "value": 86
        },
        {
          "country": "CA",
          "value": 159
        },
        {
          "country": "IN",
          "value": 9600
        },
        {
          "country": "EU",
          "value": 95
        },
        {
          "country": "AU",
          "value": 169
        },
        {
          "country": "UK",
          "value": 85
        }
      ],
      "photos": [
        "https://cdn.example.com/products/aura-scan/single-1.jpg",
        "https://cdn.example.com/products/aura-scan/single-2.jpg",
        "https://cdn.example.com/products/aura-scan/single-3.jpg"
      ],
      "createdAt": "2025-01-08T09:30:00.000Z",
      "updatedAt": "2025-01-08T09:30:00.000Z"
    },
    {
      "_id": "aura-scan-family",
      "label": "Aura Scan Family",
      "parent": "Aura Scan",
      "root": "Aura Scan",
      "minimumDelayInDays": 5,
      "pricings": [
        {
          "country": "US",
          "value": 221
        },
        {
          "country": "middle-east",
          "value": 149
        },
        {
          "country": "CA",
          "value": 302
        },
        {
          "country": "IN",
          "value": 15000
        },
        {
          "country": "EU",
          "value": 185
        },
        {
          "country": "AU",
          "value": 339
        },
        {
          "country": "UK",
          "value": 167
        }
      ],
      "photos": [
        "https://cdn.example.com/products/aura-scan/single-1.jpg",
        "https://cdn.example.com/products/aura-scan/single-2.jpg",
        "https://cdn.example.com/products/aura-scan/single-3.jpg"
      ],
      "createdAt": "2025-01-08T09:30:00.000Z",
      "updatedAt": "2025-01-08T09:30:00.000Z"
    },
  ],
  "count": 2
}
```

## 🌍 GET `/products/:id`

### Description

- Fetch product details

### Response Body

```json
{
  "product": {
    "_id": "aura-scan-single",
    "label": "Aura Scan Single Person",
    "parent": "Aura Scan",
    "root": "Aura Scan",
    "minimumDelayInDays": 3,
    "pricings": [
      {
        "country": "US",
        "value": 111
      },
      {
        "country": "middle-east",
        "value": 86
      },
      {
        "country": "CA",
        "value": 159
      },
      {
        "country": "IN",
        "value": 9600
      },
      {
        "country": "EU",
        "value": 95
      },
      {
        "country": "AU",
        "value": 169
      },
      {
        "country": "UK",
        "value": 85
      }
    ],
    "photos": [
      "https://cdn.example.com/products/aura-scan/single-1.jpg",
      "https://cdn.example.com/products/aura-scan/single-2.jpg",
      "https://cdn.example.com/products/aura-scan/single-3.jpg"
    ],
    "createdAt": "2025-01-08T09:30:00.000Z",
    "updatedAt": "2025-01-08T09:30:00.000Z"
  }
}
```

## 🔐 POST `/admin/products`

### Description

- Create a new product
- API only for `super-admin`

### Request Body

```json
{
  "_id": "aura-scan-single",
  "label": "Aura Scan Single Person",
  "parent": "Aura Scan",
  "root": "Aura Scan",
  "minimumDelayInDays": 3,
  "pricings": [
    {
      "country": "US",
      "value": 111
    },
    {
      "country": "middle-east",
      "value": 86
    },
    {
      "country": "CA",
      "value": 159
    },
    {
      "country": "IN",
      "value": 9600
    },
    {
      "country": "EU",
      "value": 95
    },
    {
      "country": "AU",
      "value": 169
    },
    {
      "country": "UK",
      "value": 85
    }
  ]
}
```

### Response Body

```json
{
  "message": "Product created successfully"
}
```

## 🔐 PATCH `/admin/products/:id`

### Description

- Update the product
- API only for `super-admin`

### Request Body

```json
{
  "label?": "Aura Scan Single Person",
  "parent?": "Aura Scan",
  "root?": "Aura Scan",
  "minimumDelayInDays?": 3,
  "pricings?": [
    {
      "country": "US",
      "value": 111
    },
    {
      "country": "middle-east",
      "value": 86
    },
    {
      "country": "CA",
      "value": 159
    },
    {
      "country": "IN",
      "value": 9600
    },
    {
      "country": "EU",
      "value": 95
    },
    {
      "country": "AU",
      "value": 169
    },
    {
      "country": "UK",
      "value": 85
    }
  ]
}
```

### Response Body

```json
{
  "message": "Product updated successfully"
}
```

## 🔐 DELETE `/admin/products/:id`

### Description

- Delete the product
- API only for `super-admin`
- Also delete its files on cloud

### Response Body

```json
{
  "message": "Product deleted successfully"
}
```

## 🔐 PUT `/admin/products/:id/photos`

### Description

- Add photos to a product
- API only for `super-admin`
- Returns final photos list which are remaining

### Request Body (Form Data)

```json
{
  "photos": Image[]
}
```

### Response Body

```json
{
  "photos": [
    "https://cdn.example.com/products/files/final-output.jpg",
    "https://cdn.example.com/products/files/final-output.jpg"
  ]
}
```

## 🔐 DELETE `/admin/products/:id/photos`

### Description

- Delete photos to a product
- API only for `super-admin`
- Only delete those photos which are given in body
- Returns final photos list which are remaining

### Request Body

```json
{
  "photos": [
    "https://cdn.example.com/products/files/final-output.jpg",
    "https://cdn.example.com/products/files/final-output.jpg"
  ]
}
```

### Response Body

```json
{
  "photos": [
    "https://cdn.example.com/products/files/final-output.jpg",
    "https://cdn.example.com/products/files/final-output.jpg"
  ]
}
```
