# Blog Backend API

A complete, production-ready backend for a Blog App built with Node.js, Express, and MongoDB using MVC architecture.

## 🚀 Features

- **MVC Architecture**: Clean separation of concerns with routes, controllers, models, and middleware
- **Authentication**: JWT-based authentication with bcrypt password hashing
- **CRUD Operations**: Full Create, Read, Update, Delete functionality for blog posts
- **Advanced Queries**: Pagination, search, and sorting capabilities
- **Validation**: Comprehensive input validation using express-validator
- **Security**: Helmet, CORS, rate limiting, and secure headers
- **Error Handling**: Centralized error handling with consistent response format
- **Logging**: Request logging with color-coded status codes
- **Production Ready**: Environment configuration, graceful shutdown, and best practices

## 📁 Project Structure

```
project/
  ├─ src/
  │   ├─ server.js          # Server entry point
  │   ├─ app.js             # Express app configuration
  │   ├─ routes/            # Route definitions
  │   │   ├─ post-routes.js # Post CRUD routes
  │   │   └─ auth-routes.js # Authentication routes
  │   ├─ controllers/       # Business logic
  │   │   ├─ post-controller.js # Post operations
  │   │   └─ auth-controller.js # Auth operations
  │   ├─ models/            # Database models
  │   │   ├─ post-model.js  # Post schema
  │   │   └─ user-model.js  # User schema
  │   ├─ middleware/        # Custom middleware
  │   │   ├─ request-logger.js # Request logging
  │   │   ├─ error-handler.js  # Error handling
  │   │   ├─ not-found.js      # 404 handler
  │   │   └─ auth.js           # JWT authentication
  │   └─ config/            # Configuration
  │       └─ index.js       # Environment variables
  ├─ .env.example           # Environment variables template
  ├─ package.json           # Dependencies and scripts
  └─ README.md              # This file
```

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd blog-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```env
   MONGODB_URI=mongodb://localhost:27017/blog-app
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRES_IN=7d
   PORT=3000
   NODE_ENV=development
   ```

4. **Start MongoDB**
   - **Local**: Make sure MongoDB is running on your machine
   - **Atlas**: Use MongoDB Atlas connection string in `.env`

5. **Run the application**
   ```bash
   # Development mode with auto-reload
   npm run dev
   
   # Production mode
   npm start
   ```

## 🗄️ Database Models

### User Model
```javascript
{
  username: String (2-60 chars, unique),
  email: String (unique, validated),
  passwordHash: String (min 6 chars),
  createdAt: Date,
  updatedAt: Date
}
```

### Post Model
```javascript
{
  title: String (3-120 chars, required),
  content: String (10-10000 chars, required),
  author: String (2-60 chars, required),
  tags: [String] (optional),
  pictureUrl: String (optional, URL validated),
  createdAt: Date,
  updatedAt: Date
}
```

## 🔐 Authentication

### Register User
```bash
POST /auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Login User
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response includes JWT token:**
```json
{
  "data": {
    "user": {
      "id": "user_id",
      "username": "john_doe",
      "email": "john@example.com"
    },
    "token": "jwt_token_here"
  },
  "error": null
}
```

## 📝 API Endpoints

### Public Endpoints

#### Get All Posts
```bash
GET /api/posts?page=1&limit=10&q=search&sort=createdAt&order=desc
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Posts per page (default: 10)
- `q`: Search query in title/content
- `sort`: Sort field (createdAt, title)
- `order`: Sort order (asc, desc)

#### Get Single Post
```bash
GET /api/posts/:id
```

### Protected Endpoints (Require JWT Token)

**Add Authorization header:**
```bash
Authorization: Bearer <your_jwt_token>
```

#### Create Post
```bash
POST /api/posts
Content-Type: application/json

{
  "title": "My First Blog Post",
  "content": "This is the content of my first blog post...",
  "author": "John Doe",
  "tags": ["blog", "first-post"],
  "pictureUrl": "https://example.com/image.jpg"
}
```

#### Update Post
```bash
PUT /api/posts/:id
Content-Type: application/json

{
  "title": "Updated Blog Post Title",
  "content": "Updated content..."
}
```

#### Delete Post
```bash
DELETE /api/posts/:id
```

## 📊 Response Format

### Success Response
```json
{
  "data": {
    "posts": [...],
    "pagination": {...}
  },
  "error": null
}
```

### Error Response
```json
{
  "data": null,
  "error": {
    "message": "Error description",
    "details": "Additional error details (development only)"
  }
}
```

## 🧪 Testing with cURL

### 1. Register a new user
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 2. Login and get token
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 3. Create a post (use token from login)
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Test Blog Post",
    "content": "This is a test blog post content.",
    "author": "Test User",
    "tags": ["test", "blog"]
  }'
```

### 4. Get all posts
```bash
curl http://localhost:3000/api/posts
```

### 5. Get posts with search and pagination
```bash
curl "http://localhost:3000/api/posts?page=1&limit=5&q=test&sort=createdAt&order=desc"
```

### 6. Update a post
```bash
curl -X PUT http://localhost:3000/api/posts/POST_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Updated Test Blog Post"
  }'
```

### 7. Delete a post
```bash
curl -X DELETE http://localhost:3000/api/posts/POST_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/blog-app` |
| `JWT_SECRET` | Secret key for JWT tokens | `fallback-secret-key` |
| `JWT_EXPIRES_IN` | JWT token expiration time | `7d` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment mode | `development` |

## 🚀 Scripts

```bash
npm run dev    # Start development server with nodemon
npm start      # Start production server
```

## 🛡️ Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Input Validation**: Comprehensive validation using express-validator
- **Password Hashing**: bcrypt with 12 salt rounds
- **JWT Authentication**: Secure token-based authentication

## 📝 Logging

The API includes comprehensive logging:
- **Request Logger**: Logs all HTTP requests with method, path, status, and response time
- **Color-coded**: Different colors for different status codes
- **Error Logging**: Detailed error logging for debugging

## 🔍 Search and Pagination

- **Text Search**: Full-text search across post titles and content
- **Pagination**: Configurable page size and navigation
- **Sorting**: Sort by creation date or title in ascending/descending order
- **Filtering**: Query-based filtering capabilities

## 🚨 Error Handling

- **Centralized**: All errors go through a single error handler
- **Consistent Format**: Uniform error response structure
- **Validation Errors**: Detailed validation error messages
- **MongoDB Errors**: Proper handling of database errors
- **JWT Errors**: Authentication error handling

## 📈 Performance Features

- **Database Indexing**: Optimized indexes for search and sorting
- **Rate Limiting**: Prevents abuse and ensures fair usage
- **Response Optimization**: Efficient data serialization
- **Graceful Shutdown**: Proper cleanup on server termination

## 🚀 Deployment

1. **Set production environment variables**
2. **Use PM2 or similar process manager**
3. **Set up reverse proxy (nginx)**
4. **Configure SSL certificates**
5. **Set up monitoring and logging**

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository.
