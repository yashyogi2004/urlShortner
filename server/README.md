# URL Shortener Service

A high-performance URL shortening service built with Node.js, Express, MongoDB, and Redis. This service allows users to create short URLs from long URLs and redirect to the original URL with comprehensive analytics and caching.

## Features

- **URL Shortening**: Convert long URLs into short, easy-to-share URLs
- **URL Redirection**: Redirect short URLs to their original destinations
- **Click Tracking**: Track the number of clicks for each shortened URL
- **Statistics**: Get detailed statistics for each shortened URL
- **Caching**: Redis caching for improved performance and faster redirects (1-hour TTL)
- **Rate Limiting**: Protect the API with rate limiting (100 requests per 60 seconds)
- **URL Deduplication**: Automatically returns existing short URL if the same long URL is already shortened
- **Automatic Expiration**: URLs automatically expire after 30 days
- **CORS Support**: Cross-Origin Resource Sharing enabled for all origins

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js v5.2.1
- **Database**: MongoDB v9.4.1 (via Mongoose)
- **Cache**: Redis v5.12.1
- **Rate Limiting**: express-rate-limit v8.3.2
- **CORS**: cors v2.8.6
- **Environment Management**: dotenv v17.4.2

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd urlshortner/server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```
3. **setup env file**
    - PORT =
    - MONGO_URI =
    - PASSWORD=
    - HOST=
    - PORT_REDIS=
    - USER_REDIS=


4. **Ensure MongoDB and Redis are running**
   - MongoDB should be accessible at the configured MONGODB_URI
   - Redis should be accessible at the configured host and port

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/urlshortener |
| `REDIS_HOST` | Redis server hostname | localhost |
| `REDIS_PORT` | Redis server port | 6379 |
| `REDIS_PASSWORD` | Redis password (if required) | (empty) |
| `NODE_ENV` | Environment (development/production) | development |

## API Endpoints

### 1. Create Short URL
**Endpoint**: `POST /api/shorten`

**Request**:
```json
{
  "originalUrl": "https://www.example.com/very/long/url/path"
}
```

**Response** (Success - 200):
```json
{
  "shortUrl": "http://localhost:4000/api/abcd12"
}
```

**Response** (Error - 400):
```json
{
  "error": "Original URL is required"
}
```

---

### 2. Redirect to Original URL
**Endpoint**: `GET /api/:shortUrl`

**Description**: Redirects to the original URL and increments click count

**Response**: HTTP 302 Redirect to original URL

**Response** (Error - 404):
```json
{
  "error": "Short URL not found"
}
```

---

### 3. Get URL Statistics
**Endpoint**: `GET /api/:shortUrl/stats`

**Response** (Success - 200):
```json
{
  "urlDoc": {
    "_id": "507f1f77bcf86cd799439011",
    "originalUrl": "https://www.example.com/very/long/url/path",
    "shortUrl": "abcd12",
    "clicks": 42,
    "createdAt": "2026-04-17T10:30:00.000Z",
    "expireAt": "2026-05-17T10:30:00.000Z"
  }
}
```

---

### 4. Delete Short URL
**Endpoint**: `DELETE /api/:shortUrl`

**Response** (Success - 200):
```json
{
  "message": "Short URL deleted successfully"
}
```

**Response** (Error - 404):
```json
{
  "error": "Short URL not found"
}
```

## Rate Limiting

The API implements rate limiting on all routes:
- **Limit**: 100 requests per 60 seconds
- **Per**: IP address
- **Response**: 429 Too Many Requests

```json
{
  "error": "Too many requests. Try again later."
}
```

## Running the Server

### Development
```bash
npm start
```

### With Nodemon (Auto-restart on file changes)
```bash
npx nodemon server.js
```

The server will start on the configured PORT (default: 3000) and display:
```
Server is running on port 4000
MongoDB connected successfully
Redis connected successfully
```

## Project Structure

```
server/
├── controller/
│   └── urlController.js          # Request handlers for URL operations
├── db/
│   ├── connection.js             # MongoDB connection setup
│   ├── redisConnection.js        # Redis connection setup
│   └── models/
│       ├── url.js                # URL data schema
│       └── count.js              # Counter for ID generation
├── middleware/
│   └── ratelimit.js              # Rate limiting middleware
├── routes/
│   └── urlRoutes.js              # API routes
├── utils/
│   ├── Base62Algo.js             # Base62 encoding/decoding algorithm
│   └── getnextId.js              # Unique ID generator
├── server.js                     # Express app entry point
├── package.json                  # Project dependencies
├── .env                          # Environment variables
└── README.md                     # This file
```

## How It Works

### URL Shortening Flow
1. User sends a long URL to `/api/shorten`
2. System checks if the URL already exists (deduplication)
3. If new, a unique ID is generated and encoded using Base62 algorithm
4. Short URL is created and stored in MongoDB
5. Short URL is returned to the user

### URL Redirection Flow
1. User accesses `/api/:shortUrl`
2. System checks Redis cache first (1-hour TTL)
3. If cached, redirects immediately
4. If not cached, fetches from MongoDB and caches it
5. Click count is incremented
6. User is redirected to original URL

### Caching Strategy
- **Cache TTL**: 1 hour (3600 seconds)
- **Cache Key**: Short URL identifier
- **Cache Value**: Original URL
- **Invalidation**: Automatic expiration after 1 hour or manual deletion

## Error Handling

The API returns appropriate HTTP status codes:
- `200 OK` - Successful operation
- `302 Found` - Redirect to original URL
- `400 Bad Request` - Missing required parameters
- `404 Not Found` - Short URL not found
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error

## Database Schema

### URL Document
```javascript
{
  _id: ObjectId,
  originalUrl: String,          // The long URL
  shortUrl: String,             // The shortened code (6 characters)
  clicks: Number,               // Click count (default: 0)
  createdAt: Date,              // Creation timestamp
  expireAt: Date                // Auto-deletion timestamp (30 days)
}
```

## Performance Optimizations

- **Redis Caching**: Reduces database hits for frequently accessed URLs
- **URL Deduplication**: Prevents duplicate short URLs for the same long URL
- **Base62 Encoding**: Efficient encoding algorithm for short URL generation
- **Connection Pooling**: MongoDB and Redis connection pooling for better performance
- **Rate Limiting**: Protects API from abuse and ensures fair usage

## Future Enhancements

- User authentication and authorization
- Custom short URL slugs
- Analytics dashboard
- QR code generation
- URL preview before redirect
- Bulk URL shortening
- API key management
- Link expiration customization
- Click analytics with timestamps and geographic data
- Admin panel

## Contributing

Contributions are welcome! Please feel free to submit a pull request.

## License

ISC

## Author

Yash
