# Yatra Backend API

Express.js + MongoDB backend for the Nepal Tourism Platform.

## Features

- ✅ JWT Authentication
- ✅ Role-based access control (Tourist/Guide/Admin)
- ✅ Destinations CRUD with recommendations
- ✅ Guide search and booking system
- ✅ Map pins with geospatial queries
- ✅ Review system
- ✅ Wishlist functionality
- ✅ Rate limiting & security headers

## Prerequisites

- Node.js v18+ installed
- MongoDB installed locally OR MongoDB Atlas account

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup MongoDB

**Option A: Local MongoDB**
```bash
# Install MongoDB from https://www.mongodb.com/try/download/community
# Start MongoDB service
mongod
```

**Option B: MongoDB Atlas (Cloud)**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create cluster
4. Get connection string
5. Update `.env` file

### 3. Configure Environment

Copy `.env.example` to `.env` (already done):
```bash
# .env file is already created with default values
# Update MONGODB_URI if using MongoDB Atlas
```

**Important**: Update `MONGODB_URI` in `.env`:
- Local: `mongodb://localhost:27017/yatra`
- Atlas: `mongodb+srv://username:password@cluster.mongodb.net/yatra`

### 4. Seed Database

```bash
npm run seed
```

This creates demo users and destinations.

### 5. Start Server

```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

Server runs on **http://localhost:5000**

## Demo Credentials

After seeding, use these to login:

**Admin:**
- Email: `admin@yatra.com`
- Password: `Admin@123`

**Tourist:**
- Email: `sarah@example.com`
- Password: `Tourist@123`

**Guide:**
- Email: `pasang@yatra.com`
- Password: `Guide@123`

## API Endpoints

### Authentication
```
POST   /api/auth/register    - Register new user
POST   /api/auth/login       - Login
GET    /api/auth/me          - Get current user (Protected)
PUT    /api/auth/me          - Update profile (Protected)
POST   /api/auth/logout      - Logout
```

### Destinations
```
GET    /api/destinations                  - Get all destinations
GET    /api/destinations/recommendations  - Get personalized (Tourist only)
GET    /api/destinations/:id              - Get single destination
POST   /api/destinations                  - Create (Admin only)
PUT    /api/destinations/:id              - Update (Admin only)
DELETE /api/destinations/:id              - Delete (Admin only)
```

### Guides
```
GET    /api/guides                   - Search guides
GET    /api/guides/:id               - Get guide profile
PUT    /api/guides/me/availability   - Update availability (Guide only)
```

### Bookings
```
POST   /api/bookings                - Create booking (Tourist only)
GET    /api/bookings/my-bookings    - My bookings (Tourist only)
GET    /api/bookings/my-requests    - Booking requests (Guide only)
GET    /api/bookings/:id            - Get single booking
PUT    /api/bookings/:id/accept     - Accept booking (Guide only)
PUT    /api/bookings/:id/decline    - Decline booking (Guide only)
PUT    /api/bookings/:id/cancel     - Cancel booking (Tourist only)
PUT    /api/bookings/:id/complete   - Mark complete (Guide only)
```

### Map Pins
```
POST   /api/map-pins              - Create pin (Protected)
GET    /api/map-pins/my-pins      - My pins (Protected)
GET    /api/map-pins/public       - Public pins
GET    /api/map-pins/nearby       - Nearby pins (geospatial)
GET    /api/map-pins/:id          - Get single pin
PUT    /api/map-pins/:id          - Update pin (Owner only)
DELETE /api/map-pins/:id          - Delete pin (Owner only)
POST   /api/map-pins/:id/comments - Add comment (Protected)
```

### Wishlist
```
GET    /api/wishlist                  - Get my wishlist (Protected)
POST   /api/wishlist/:destinationId   - Add to wishlist (Protected)
DELETE /api/wishlist/:destinationId   - Remove from wishlist (Protected)
```

### Reviews
```
POST   /api/reviews                  - Create review (Protected)
GET    /api/reviews/guide/:guideId   - Get guide reviews
PUT    /api/reviews/:id/helpful      - Mark helpful (Protected)
POST   /api/reviews/:id/response     - Respond to review (Guide only)
```

## Testing with Postman/Thunder Client

### 1. Register/Login
```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "sarah@example.com",
  "password": "Tourist@123"
}
```

Response includes `token`.

### 2. Use Token for Protected Routes
```http
GET http://localhost:5000/api/auth/me
Authorization: Bearer YOUR_TOKEN_HERE
```

### 3. Get Destinations
```http
GET http://localhost:5000/api/destinations
```

### 4. Create Booking
```http
POST http://localhost:5000/api/bookings
Authorization: Bearer TOURIST_TOKEN
Content-Type: application/json

{
  "guideId": "GUIDE_ID_HERE",
  "startDate": "2026-03-15",
  "endDate": "2026-03-20",
  "destinations": ["DESTINATION_ID"],
  "packageType": "Multi-Day Expedition",
  "groupSize": 2,
  "specialRequirements": "Vegetarian meals",
  "totalPrice": 21000
}
```

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js         # MongoDB connection
│   │   └── cloudinary.js       # Image upload config
│   ├── models/
│   │   ├── User.js            # User/Guide/Admin model
│   │   ├── Destination.js     # Destinations
│   │   ├── Booking.js         # Booking requests
│   │   ├── MapPin.js          # Map pins
│   │   ├── Review.js          # Reviews
│   │   └── Wishlist.js        # Wishlists
│   ├── controllers/           # Business logic
│   ├── routes/               # API routes
│   ├── middleware/
│   │   ├── auth.js           # JWT verification & RBAC
│   │   ├── upload.js         # File upload
│   │   └── errorHandler.js   # Global error handler
│   ├── utils/
│   │   └── jwt.js            # JWT helpers
│   ├── seeds/                # Demo data scripts
│   ├── app.js                # Express app setup
│   └── server.js             # Server entry point
├── .env                      # Environment variables
├── .gitignore
├── package.json
└── README.md
```

## Environment Variables

```env
PORT=5000                    # Server port
NODE_ENV=development         # Environment
MONGODB_URI=...              # MongoDB connection string
JWT_SECRET=...               # JWT secret key
JWT_EXPIRE=7d                # Token expiration
FRONTEND_URL=...             # Frontend URL for CORS
RATE_LIMIT_MAX=100          # Max requests per window
RATE_LIMIT_WINDOW_MS=900000 # Rate limit window (15 min)
```

## Troubleshooting

### MongoDB Connection Error
```
❌ MongoDB Connection Error: MongoNetworkError
```
**Solution:** Check if MongoDB is running or if Atlas connection string is correct.

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:** Change PORT in `.env` or kill process using port 5000.

### JWT Token Invalid
```
401 Unauthorized: Invalid token
```
**Solution:** Get new token by logging in again.

### Seed Script Fails
```
❌ Error seeding users: E11000 duplicate key error
```
**Solution:** Users already exist. Clear database:
```javascript
// In MongoDB shell
use yatra
db.users.deleteMany({})
```

## Next Steps

1. ✅ Backend running? Test with Postman
2. 📱 Connect frontend (Next.js)
3. 🗺️ Implement map feature (Leaflet)
4. 📤 Add file upload (Cloudinary)
5. 🚀 Deploy to Railway/Render

## Support

- Backend Issues: Check console logs
- Database: Verify MongoDB connection
- Authentication: Check JWT token in headers
- CORS: Verify FRONTEND_URL in `.env`
