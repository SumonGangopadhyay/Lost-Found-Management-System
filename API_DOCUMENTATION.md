# API DOCUMENTATION - Lost & Found Management System

## Base URL
```
http://localhost:3000/api
```

---

## 🔍 ENDPOINTS OVERVIEW

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Check server status |
| POST | `/users` | Create/Get user |
| GET | `/users/:userId` | Get user by ID |
| POST | `/items/lost` | Post lost item |
| POST | `/items/found` | Post found item |
| GET | `/items` | Get all items (with filters) |
| GET | `/items/:itemId` | Get item by ID |
| PUT | `/items/:itemId` | Update item |
| DELETE | `/items/:itemId` | Delete item |
| GET | `/matches/:itemId` | Get matches for item |
| GET | `/matches` | Get all matches |
| PUT | `/matches/:matchId` | Update match status |
| GET | `/stats` | Get dashboard statistics |

---

## 📝 DETAILED ENDPOINTS

### 1. Health Check
**GET** `/api/health`

Check if the server is running.

**Response:**
```json
{
  "status": "OK",
  "message": "Lost & Found API is running",
  "timestamp": "2024-01-29T10:30:00.000Z"
}
```

---

### 2. User Management

#### Create/Get User
**POST** `/api/users`

Create a new user or retrieve existing user.

**Request Body:**
```json
{
  "userId": "user_abc123",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "_id": "65b8f...",
    "userId": "user_abc123",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "createdAt": "2024-01-29T10:30:00.000Z"
  }
}
```

#### Get User by ID
**GET** `/api/users/:userId`

Get user information by user ID.

**Response:**
```json
{
  "success": true,
  "user": {
    "userId": "user_abc123",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

---

### 3. Item Management

#### Post Lost Item
**POST** `/api/items/lost`

Post a new lost item.

**Request:** (multipart/form-data)
```javascript
FormData {
  itemName: "Blue Backpack",
  category: "Bags",
  location: "Library",
  date: "2024-01-28",
  description: "Nike blue backpack with laptop compartment",
  contactName: "John Doe",
  contactEmail: "john@example.com",
  contactPhone: "+1234567890",
  userId: "user_abc123",
  image: File (optional)
}
```

**Response:**
```json
{
  "success": true,
  "item": {
    "itemId": "item_1706522400000_abc123",
    "type": "lost",
    "itemName": "Blue Backpack",
    "category": "Bags",
    "location": "Library",
    "date": "2024-01-28T00:00:00.000Z",
    "description": "Nike blue backpack with laptop compartment",
    "contactName": "John Doe",
    "contactEmail": "john@example.com",
    "contactPhone": "+1234567890",
    "userId": "user_abc123",
    "status": "active",
    "imageUrl": "/uploads/item-1706522400000-123456789.jpg",
    "createdAt": "2024-01-29T10:30:00.000Z"
  },
  "matches": 2,
  "potentialMatches": [...]
}
```

#### Post Found Item
**POST** `/api/items/found`

Post a new found item. (Same format as POST lost item)

#### Get All Items
**GET** `/api/items`

Get all items with optional filters.

**Query Parameters:**
- `type` - "lost" or "found"
- `category` - Item category
- `location` - Location name
- `status` - "active", "resolved", or "expired"
- `userId` - User ID
- `limit` - Number of items to return

**Example:**
```
GET /api/items?type=lost&category=Electronics&limit=10
```

**Response:**
```json
{
  "success": true,
  "count": 10,
  "items": [
    {
      "itemId": "item_123",
      "type": "lost",
      "itemName": "iPhone 13",
      "category": "Electronics",
      ...
    }
  ]
}
```

#### Get Item by ID
**GET** `/api/items/:itemId`

Get detailed information about a specific item.

**Response:**
```json
{
  "success": true,
  "item": {
    "itemId": "item_123",
    "type": "lost",
    "itemName": "iPhone 13",
    "category": "Electronics",
    "location": "Library",
    "date": "2024-01-28T00:00:00.000Z",
    "description": "Black iPhone 13 with blue case",
    "contactName": "John Doe",
    "contactEmail": "john@example.com",
    "contactPhone": "+1234567890",
    "userId": "user_abc123",
    "status": "active",
    "imageUrl": "/uploads/item-123.jpg",
    "createdAt": "2024-01-29T10:30:00.000Z",
    "updatedAt": "2024-01-29T10:30:00.000Z"
  }
}
```

#### Update Item
**PUT** `/api/items/:itemId`

Update an existing item.

**Request Body:**
```json
{
  "status": "resolved",
  "description": "Updated description"
}
```

**Response:**
```json
{
  "success": true,
  "item": {
    "itemId": "item_123",
    "status": "resolved",
    "updatedAt": "2024-01-29T11:00:00.000Z",
    ...
  }
}
```

#### Delete Item
**DELETE** `/api/items/:itemId`

Delete an item and its associated image.

**Response:**
```json
{
  "success": true,
  "message": "Item deleted successfully"
}
```

---

### 4. Matching

#### Get Matches for Item
**GET** `/api/matches/:itemId`

Get all potential matches for a specific item.

**Response:**
```json
{
  "success": true,
  "count": 3,
  "matches": [
    {
      "score": 85,
      "lostItem": {...},
      "foundItem": {...}
    }
  ]
}
```

#### Get All Matches
**GET** `/api/matches`

Get all matches in the system.

**Response:**
```json
{
  "success": true,
  "count": 15,
  "matches": [
    {
      "_id": "65b8f...",
      "lostItemId": "item_lost_123",
      "foundItemId": "item_found_456",
      "matchScore": 85,
      "status": "pending",
      "createdAt": "2024-01-29T10:30:00.000Z",
      "lostItem": {...},
      "foundItem": {...}
    }
  ]
}
```

#### Update Match Status
**PUT** `/api/matches/:matchId`

Update the status of a match.

**Request Body:**
```json
{
  "status": "confirmed"
}
```

**Response:**
```json
{
  "success": true,
  "match": {
    "_id": "65b8f...",
    "status": "confirmed",
    ...
  }
}
```

---

### 5. Statistics

#### Get Dashboard Statistics
**GET** `/api/stats`

Get comprehensive statistics for the dashboard.

**Response:**
```json
{
  "success": true,
  "stats": {
    "lostItems": 45,
    "foundItems": 38,
    "potentialMatches": 12,
    "resolvedItems": 15,
    "totalActive": 83,
    "categoryBreakdown": [
      { "_id": "Electronics", "count": 25 },
      { "_id": "Bags", "count": 18 },
      { "_id": "Keys", "count": 15 }
    ],
    "locationBreakdown": [
      { "_id": "Library", "count": 30 },
      { "_id": "Cafeteria", "count": 20 },
      { "_id": "Bus Station", "count": 15 }
    ]
  }
}
```

---

## 🔒 ERROR RESPONSES

All endpoints return consistent error responses:

**400 Bad Request:**
```json
{
  "success": false,
  "error": "Invalid request data"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "message": "Item not found"
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "error": "Database connection error"
}
```

---

## 📊 MATCHING ALGORITHM

The system uses a scoring algorithm to match lost and found items:

### Scoring Breakdown:
- **Category Match**: 40 points
- **Location Match**: 30 points
- **Date Proximity**: 20 points
  - Within 7 days: +20 points
  - Within 14 days: +10 points
- **Description Similarity**: 10 points
  - Based on common words

### Match Threshold:
Items with a score of **50 or higher** are considered potential matches.

**Example Calculation:**
```
Lost Item: iPhone 13, Electronics, Library, Jan 25
Found Item: Black Phone, Electronics, Library, Jan 26

Score = 40 (category) + 30 (location) + 20 (1 day) + 5 (description) = 95%
```

---

## 🖼️ IMAGE UPLOAD

### Supported Formats:
- JPEG (.jpg, .jpeg)
- PNG (.png)
- GIF (.gif)
- WebP (.webp)

### Size Limit:
- Maximum: 5 MB per image

### Storage:
- Images stored in `/uploads` directory
- Filename format: `item-{timestamp}-{random}.{ext}`

### Access:
```
http://localhost:3000/uploads/item-1706522400000-123456789.jpg
```

---

## 🔐 CORS Configuration

The API supports CORS for frontend integration:

```javascript
// Allowed origins
CORS_ORIGIN=http://localhost:5500
```

---

## 📱 EXAMPLE API CALLS

### Using JavaScript Fetch

#### Post Lost Item
```javascript
const formData = new FormData();
formData.append('itemName', 'Blue Backpack');
formData.append('category', 'Bags');
formData.append('location', 'Library');
formData.append('date', '2024-01-28');
formData.append('description', 'Nike blue backpack');
formData.append('contactName', 'John Doe');
formData.append('contactEmail', 'john@example.com');
formData.append('userId', 'user_123');

const response = await fetch('http://localhost:3000/api/items/lost', {
  method: 'POST',
  body: formData
});

const data = await response.json();
console.log(data);
```

#### Get All Lost Items
```javascript
const response = await fetch('http://localhost:3000/api/items?type=lost');
const data = await response.json();
console.log(data.items);
```

#### Get Statistics
```javascript
const response = await fetch('http://localhost:3000/api/stats');
const data = await response.json();
console.log(data.stats);
```

---

## 🧪 Testing with Postman

### Import Collection
1. Open Postman
2. Click "Import"
3. Create requests for each endpoint
4. Save as "Lost & Found API Collection"

### Environment Variables
```
API_URL: http://localhost:3000/api
USER_ID: user_abc123
```

---

## 📈 Rate Limiting

Currently, there is no rate limiting implemented. For production, consider:
- Implementing rate limiting middleware
- Limiting requests per IP/user
- Throttling file uploads

---

## 🔧 API Configuration

### Environment Variables
```bash
PORT=3000
MONGODB_URI=mongodb://localhost:27017/lost-found-db
MAX_FILE_SIZE=5242880
CORS_ORIGIN=http://localhost:5500
```

---

**API Version:** 1.0.0  
**Last Updated:** January 2024
