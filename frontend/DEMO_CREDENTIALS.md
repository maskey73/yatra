# 🔐 Demo Login Credentials

## ⚠️ IMPORTANT NOTE
**These credentials will ONLY work once the backend is implemented!**

Currently, your project has NO authentication system. Login/Register pages are just UI that redirect to dashboard without verification.

---

## 👤 User Accounts (To Be Created in Database)

### 1. **ADMIN ACCOUNT**
```min@ya
Email: adtra.com
Password: Admin@123
Role: admin
Access:
  ✓ Full system access
  ✓ User management
  ✓ Destination CRUD
  ✓ Booking management
  ✓ Analytics dashboard
  ✓ Content moderation
```

### 2. **TOURIST ACCOUNTS**

#### Tourist 1 - Adventure Seeker
```
Email: sarah@example.com
Password: Tourist@123
Role: tourist
Name: Sarah Mitchell
Country: USA
Preferences:
  - Adventure Sports
  - High Altitude Trekking
  - Nature & Wildlife
Budget: Luxury
Fitness: High
```

#### Tourist 2 - Cultural Explorer
```
Email: rahul@example.com
Password: Tourist@123
Role: tourist
Name: Rahul Kumar
Country: India
Preferences:
  - Religious Sites
  - Cultural Heritage
  - Urban Exploration
Budget: Mid-range
Fitness: Medium
```

#### Tourist 3 - Family Traveler
```
Email: yuki@example.com
Password: Tourist@123
Role: tourist
Name: Yuki Tanaka
Country: Japan
Preferences:
  - Cultural Heritage
  - Nature & Wildlife
Budget: Mid-range
Fitness: Low
```

### 3. **GUIDE ACCOUNTS**

#### Guide 1 - Mountain Expert
```
Email: pasang@yatra.com
Password: Guide@123
Role: guide
Name: Pasang Sherpa
Location: Solukhumbu, Nepal
Specializations:
  - High Altitude Trekking
  - Cultural Tours
  - Photography Expeditions
Languages: English, Nepali, Hindi
Price: NPR 3,500/day
Experience: 8 years
Rating: 4.9/5 (128 reviews)
```

#### Guide 2 - Cultural Specialist
```
Email: mingma@yatra.com
Password: Guide@123
Role: guide
Name: Mingma Tamang
Location: Kathmandu Valley, Nepal
Specializations:
  - Cultural Tours
  - Religious Sites
  - Family-Friendly Hikes
Languages: English, Nepali, Japanese
Price: NPR 3,000/day
Experience: 6 years
Rating: 4.8/5 (95 reviews)
```

#### Guide 3 - Wildlife Expert
```
Email: dawa@yatra.com
Password: Guide@123
Role: guide
Name: Dawa Lama
Location: Chitwan, Nepal
Specializations:
  - Wildlife Safari
  - Adventure Sports
  - Bird Watching
Languages: English, Nepali, German
Price: NPR 2,800/day
Experience: 10 years
Rating: 4.7/5 (87 reviews)
```

---

## 🧪 Testing Scenarios

### Scenario 1: Tourist Books a Guide
1. Login as `sarah@example.com`
2. Browse destinations
3. Click "Hire Guide" on Everest Base Camp
4. Select guide "Pasang Sherpa"
5. Choose dates: March 15-20, 2026
6. Add special requirements: "Vegetarian meals"
7. Confirm booking
8. **Expected:** Booking request sent to guide

### Scenario 2: Guide Manages Bookings
1. Login as `pasang@yatra.com`
2. Navigate to "Booking Requests"
3. See pending request from Sarah
4. View tourist profile
5. Accept or decline booking
6. Update calendar availability
7. **Expected:** Sarah receives notification

### Scenario 3: Tourist Creates Map Pin
1. Login as `rahul@example.com`
2. Go to "My Map"
3. Click on Kathmandu location
4. Click "Add Pin"
5. Fill details:
   - Title: "Pashupatinath Temple"
   - Category: Religious
   - Rating: 5 stars
   - Description: "Beautiful ancient temple"
   - Upload photo
6. Set visibility: Public
7. Save pin
8. **Expected:** Pin visible on map and public feed

### Scenario 4: Admin Manages Content
1. Login as `admin@yatra.com`
2. Navigate to "Destinations"
3. Click "Add New Destination"
4. Fill details:
   - Name: "Rara Lake"
   - Category: Nature
   - Region: Far-Western
   - Description: [long text]
   - Coordinates: 29.5244, 82.0808
   - Upload 5 images
5. Publish destination
6. **Expected:** Destination appears in listings

---

## 📝 Password Requirements

All passwords must meet these criteria:
- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character (@, #, $, etc.)

Example valid passwords:
- `Admin@123`
- `Tourist@123`
- `Guide@123`
- `Secure#Pass1`

---

## 🔒 Security Features to Implement

1. **JWT Authentication**
   - Access token expires in 7 days
   - Refresh token expires in 30 days
   - Stored in httpOnly cookies

2. **Password Hashing**
   - Use bcrypt with salt rounds = 10
   - Never store plain text passwords

3. **Email Verification**
   - Send verification email on registration
   - Account disabled until verified

4. **Rate Limiting**
   - Max 5 login attempts per 15 minutes
   - Max 100 API requests per 15 minutes

5. **Role-Based Access Control (RBAC)**
   ```javascript
   // Example middleware
   const checkRole = (allowedRoles) => {
     return (req, res, next) => {
       if (!allowedRoles.includes(req.user.role)) {
         return res.status(403).json({ error: 'Access denied' });
       }
       next();
     };
   };
   ```

---

## 🗄️ Database Seed Script

### Create Demo Users in MongoDB

```javascript
// backend/src/seeds/users.seed.js
const User = require('../models/User');
const bcrypt = require('bcryptjs');

const demoUsers = [
  {
    name: 'System Administrator',
    email: 'admin@yatra.com',
    password: await bcrypt.hash('Admin@123', 10),
    role: 'admin',
    verified: true
  },
  {
    name: 'Sarah Mitchell',
    email: 'sarah@example.com',
    password: await bcrypt.hash('Tourist@123', 10),
    role: 'tourist',
    country: 'USA',
    preferences: {
      categories: ['Adventure', 'Nature'],
      budget: 'Luxury',
      fitness: 'High',
      travelStyle: 'Solo'
    },
    verified: true
  },
  {
    name: 'Pasang Sherpa',
    email: 'pasang@yatra.com',
    password: await bcrypt.hash('Guide@123', 10),
    role: 'guide',
    location: 'Solukhumbu, Nepal',
    specializations: ['High Altitude Trekking', 'Cultural Tours'],
    languages: [
      { code: 'EN', name: 'English' },
      { code: 'NP', name: 'Nepali' },
      { code: 'HI', name: 'Hindi' }
    ],
    pricePerDay: 3500,
    experience: '8 Years',
    verified: true,
    licenseNumber: 'TAAN-2018-001234'
  }
  // Add more users...
];

async function seedUsers() {
  try {
    await User.deleteMany({}); // Clear existing
    await User.insertMany(demoUsers);
    console.log('✅ Demo users seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding users:', error);
  }
}

module.exports = seedUsers;
```

---

## 🚀 Quick Test Commands

### Backend API Testing (Using curl)

```bash
# Register new user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "Test@123",
    "role": "tourist"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "sarah@example.com",
    "password": "Tourist@123"
  }'

# Get current user (with token)
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Get destinations
curl -X GET http://localhost:5000/api/destinations

# Create booking (tourist)
curl -X POST http://localhost:5000/api/bookings \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "guideId": "GUIDE_ID_HERE",
    "startDate": "2026-03-15",
    "endDate": "2026-03-20",
    "destinations": ["DEST_ID_1", "DEST_ID_2"],
    "groupSize": 2,
    "specialRequirements": "Vegetarian meals"
  }'
```

### Frontend Testing (Browser Console)

```javascript
// Store token after login
localStorage.setItem('token', 'YOUR_JWT_TOKEN');

// Check current user
const token = localStorage.getItem('token');
console.log('Logged in as:', token);

// Test API call
fetch('http://localhost:5000/api/auth/me', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
  .then(res => res.json())
  .then(data => console.log('User data:', data));
```

---

## 📱 Access by Role

### Tourist Dashboard Routes:
- `/dashboard` - Overview
- `/destinations` - Browse destinations
- `/guides` - Find guides
- `/bookings` - My bookings
- `/map` - Interactive map
- `/wishlist` - Saved destinations
- `/profile` - Edit profile

### Guide Dashboard Routes:
- `/guide/dashboard` - Overview
- `/guide/bookings` - Booking requests
- `/guide/calendar` - Availability
- `/guide/earnings` - Revenue stats
- `/guide/profile` - Edit profile
- `/guide/reviews` - My reviews

### Admin Dashboard Routes:
- `/admin/dashboard` - Analytics
- `/admin/users` - User management
- `/admin/destinations` - Destination CRUD
- `/admin/bookings` - All bookings
- `/admin/reviews` - Review moderation
- `/admin/reports` - System reports

---

## 🔄 Authentication Flow

```
1. User visits /login
2. Enters email & password
3. Frontend sends POST /api/auth/login
4. Backend validates credentials
5. Backend returns JWT token + user data
6. Frontend stores token in localStorage
7. Frontend redirects based on role:
   - Tourist → /dashboard
   - Guide → /guide/dashboard
   - Admin → /admin/dashboard
8. All subsequent API calls include token in headers
9. Backend middleware verifies token on each request
10. If token expired → redirect to /login
```

---

## ⚠️ CURRENT STATUS

**❌ Backend NOT implemented yet**
**❌ Database NOT connected**
**❌ Authentication NOT working**
**❌ These credentials won't work until backend is built**

**✅ Frontend UI exists**
**✅ Mock data displays correctly**
**✅ Responsive design works**

---

## 📞 Next Steps

1. **Build Backend** (Priority #1)
   - Setup Express server
   - Connect MongoDB
   - Create User model
   - Implement auth endpoints

2. **Create These Users in Database**
   - Run seed script
   - Verify users exist in MongoDB

3. **Test Authentication**
   - Try logging in with demo credentials
   - Verify JWT token generation
   - Test protected routes

4. **Connect Frontend**
   - Update API calls
   - Add auth context
   - Implement role-based routing

---

**Last Updated:** February 7, 2026
**Status:** WAITING FOR BACKEND IMPLEMENTATION
