# LMS Backend - Quick Start Guide

## Prerequisites
- Node.js installed
- MongoDB installed and running (or MongoDB Compass connected to local instance)

## Setup Instructions

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Configure Environment
The `.env` file is already created with default settings:
- MongoDB URI: `mongodb://localhost:27017/lms_database`
- Port: 5000
- JWT Secret: (change in production!)

### 3. Start MongoDB
Make sure MongoDB is running on your system:
- **Windows**: MongoDB should be running as a service
- **Mac/Linux**: `mongod` or `brew services start mongodb-community`
- **MongoDB Compass**: Connect to `mongodb://localhost:27017`

### 4. Seed the Database
```bash
npm run seed
```

This will create:
- 3 demo users (learner, instructor, admin)
- 5 sample courses with materials

### 5. Start the Server
```bash
npm run dev
```

Server will run on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user (protected)

### Courses
- `GET /api/courses` - List all courses
- `GET /api/courses/:id` - Get course details
- `POST /api/courses` - Create course (instructor)
- `POST /api/courses/:id/enroll` - Enroll in course (learner)

### Users
- `GET /api/users/enrolled` - Get enrolled courses
- `PUT /api/users/bank` - Setup bank account
- `GET /api/users/certificates` - Get certificates

### Payments
- `POST /api/payments/process` - Process payment
- `GET /api/payments/history` - Transaction history

## Demo Credentials
- **Learner**: username: `learner1`, password: `pass123`
- **Instructor**: username: `instructor1`, password: `pass123`
- **Admin**: username: `admin`, password: `admin123`

## Testing with MongoDB Compass
1. Open MongoDB Compass
2. Connect to `mongodb://localhost:27017`
3. You should see `lms_database` with collections: users, courses, transactions, certificates

## Next Steps
- Frontend integration (replace localStorage with API calls)
- Test API endpoints with Postman/Thunder Client
- Add file upload for course materials
