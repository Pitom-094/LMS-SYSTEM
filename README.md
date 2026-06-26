# Faiom learnhub 🚀

> A Scalable, Full-Stack Learning Management System (LMS) with Premium UI/UX.

**Faiom learnhub** is a modern educational platform designed for Learners, Instructors, and Administrators. It features a secure backend, real-time financial tracking, and a premium "Glassmorphism" design system.

![Project Banner](https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&h=400&fit=crop)

## 🌟 Key Features

### 🔐 Security & Scalability
-   **Production-Grade Security**: Implemented `helmet` for secure HTTP headers.
-   **Rate Limiting**: Protected against DDoS/Abuse with `express-rate-limit`.
-   **Performance**: Enabled Gzip `compression` for faster load times.
-   **JWT Authentication**: Secure, stateless user sessions with role-based access control (RBAC).

### 🎨 Premium UI/UX
-   **Dark Mode**: System-wide dark/light theme toggle.
-   **Interactive Animations**: Scroll-triggered reveals and 3D tilt effects on cards.
-   **Glassmorphism Design**: Modern, translucent UI elements with background blur.
-   **Responsive Layout**: Fully optimized for Desktop, Tablet, and Mobile.

### 💰 Financial System
-   **Atomic Transactions**: ensuring funds are never lost during transfer.
-   **Real-time Earnings**: Instructors receive funds instantly upon course purchase.
-   **Transaction History**: Detailed financial logs for all users.

### 🎓 Learning Experience
-   **Course Management**: Create, edit, and consume rich media courses.
-   **Certificate Generation**: Auto-generated, printable PDF certificates upon completion.
-   **Progress Tracking**: Real-time enrollment and progress monitoring.

## 🛠️ Technology Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Frontend** | HTML5, CSS3, Vanilla JS | Lightweight, no-framework client for maximum performance. |
| **Backend** | Node.js, Express | Scalable REST API with robust middleware. |
| **Database** | MongoDB, Mongoose | Flexible NoSQL schema for complex data relationships. |
| **Auth** | JWT, Bcrypt | Industry-standard security for passwords and sessions. |

## 🚀 Installation & Setup

### Prerequisites
*   Node.js (v14+)
*   MongoDB (Local or Atlas URL)

### Quick Start
1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/faiom-learnhub.git
    cd faiom-learnhub
    ```

2.  **Install Dependencies**
    ```bash
    cd server
    npm install
    ```

3.  **Environment Setup**
    Create a `.env` file in the `server` folder:
    ```env
    PORT=5000
    MONGO_URI=mongodb://localhost:27017/lms_db
    JWT_SECRET=your_super_secret_key_123
    ```

4.  **Seed Database (Optional)**
    Populate with demo data:
    ```bash
    npm run seed
    ```

5.  **Start Server**
    ```bash
    npm run dev
    ```

6.  **Access App**
    Open `http://localhost:5000` in your browser.

## 📚 API Documentation

### Authentication
*   `POST /api/auth/register` - Create new account
*   `POST /api/auth/login` - Authenticate user

### Courses
*   `GET /api/courses` - List all courses (supports search)
*   `GET /api/courses/:id` - Get course details
*   `POST /api/courses/:id/enroll` - Enroll in a course

### Users & Payments
*   `GET /api/users/me` - Get current user profile
*   `POST /api/payments/process` - Purchase a course
*   `GET /api/payments/history` - View transaction history

## 👨‍💻 Credits
Developed by **Your Name** for the Advanced Web Development Final Project.

---
*© 2026 Faiom learnhub. All rights reserved.*
