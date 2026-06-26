# PawFinds - Pet Adoption and Donation Services

## 📋 Project Overview

**PawFinds** is a full-stack web application designed to facilitate pet adoption and donations. The platform connects pet owners who want to give up their pets with potential adopters, providing a streamlined process for adoption requests, admin management, and user authentication. The system includes a public-facing application for users to browse pets, submit adoption forms, and manage their profiles, along with a separate admin panel for managing pet listings and adoption requests.

---

## 🎯 Key Features

### For Users:
- **User Authentication**: Secure signup/login with JWT tokens and email verification
- **Browse Pets**: View all available pets for adoption with detailed information
- **Adoption Forms**: Submit adoption requests with personal and living situation details
- **User Profile**: Manage account information and password
- **Pet Submissions**: Users can post pets for adoption (pending admin approval)
- **Contact & Services**: Direct communication channel and information about adoption services
- **Responsive Design**: Mobile-friendly interface with React

### For Administrators:
- **Admin Dashboard**: Comprehensive dashboard with analytics and statistics
- **Pending Requests Management**: Review and approve/reject pet submission requests
- **Adoption Request Processing**: Manage adoption form submissions from users
- **Approved Pets Display**: View and manage approved pets available for adoption
- **Adopted History**: Track adopted pets and their status
- **User Management**: Monitor adoption requests and user interactions

### Core Services:
- **Email Notifications**: Automated email notifications for pet submissions, approvals, and adoptions using Nodemailer
- **File Upload**: Support for pet images during submission
- **OTP Verification**: Optional OTP-based authentication flow
- **Data Persistence**: MongoDB database with Mongoose ODM

---

## 🏗️ Architecture

### System Overview:

```
┌─────────────────────────────────────────────────────────┐
│                    Client (React)                        │
│   (Port 3000 - React Development Server)               │
│  - Components, Pages, Routing, State Management          │
│  - Redux for state management                            │
└────────────────┬────────────────────────────────────────┘
                 │ HTTP/REST API Calls
                 ↓
┌─────────────────────────────────────────────────────────┐
│              Backend Server (Express.js)                │
│   (Port 4000 - Node.js Server)                         │
│  - REST API endpoints                                   │
│  - Authentication & Authorization                       │
│  - Business Logic (Controllers)                         │
│  - Middleware (Auth, CORS, etc.)                        │
└────────────────┬────────────────────────────────────────┘
                 │ MongoDB Queries
                 ↓
┌─────────────────────────────────────────────────────────┐
│              Database (MongoDB)                          │
│  - Users Collection                                     │
│  - Pets Collection                                      │
│  - Adoption Forms Collection                            │
│  - OTP Records Collection                               │
└─────────────────────────────────────────────────────────┘
```

### Request Flow:
1. User interacts with React frontend
2. Frontend makes API calls to Express backend (http://localhost:4000)
3. Backend authenticates request with JWT tokens
4. Backend processes request and queries MongoDB
5. Response sent back to frontend with data
6. Frontend updates UI with received data

---

## 🛠️ Technology Stack

### Frontend:
- **React** (v18.2.0) - UI library
- **React Router DOM** (v6.23.1) - Client-side routing
- **Redux** - Global state management
- **Redux Thunk** - Async action handling
- **Axios** - HTTP client for API calls
- **Recharts** (v2.12.7) - Data visualization for dashboards
- **React File Base64** - File upload handling
- **Date-fns** (v3.6.0) - Date formatting and manipulation
- **Moment.js** - Additional date/time handling
- **bcryptjs** - Password hashing on client side

### Backend:
- **Express.js** (v4.19.2) - Web framework
- **Node.js** - Runtime environment (v20)
- **MongoDB** (v6.7.0) - NoSQL database
- **Mongoose** (v8.4.4) - MongoDB ODM for schema validation
- **JWT (jsonwebtoken v9.0.2)** - Token-based authentication
- **bcryptjs** (v3.0.2) - Password hashing
- **Nodemailer** (v6.9.14) - Email service
- **Multer** (v1.4.5) - File upload middleware
- **CORS** - Cross-origin request handling
- **Dotenv** - Environment variable management
- **Validator** - Input validation

### Development Tools:
- **Concurrently** - Run multiple npm scripts simultaneously
- **Nodemon** - Auto-restart server during development
- **React Scripts** - Build and development tools

---

## 🚀 How to Run the Project

### Prerequisites:
- **Node.js** v20 or higher
- **MongoDB** instance (local or cloud - MongoDB Atlas)
- **npm** or yarn package manager
- **Environment variables** file (.env)

### Installation Steps:

#### 1. Clone the Repository:
```bash
git clone <repository-url>
cd PawFinds-Pet-Adoption-and-Donation-Services
```

#### 2. Install Root Dependencies:
```bash
npm install
```

#### 3. Install Client Dependencies:
```bash
cd Client
npm install
cd ..
```

#### 4. Install Server Dependencies:
```bash
cd server
npm install
cd ..
```

#### 5. Configure Environment Variables:

Create a `.env` file in the `server/` directory with the following variables:

```env
# MongoDB Connection
mongooseURL=mongodb+srv://username:password@cluster.mongodb.net/pawfinds?retryWrites=true&w=majority

# JWT Secret for token signing
SECRET=your_jwt_secret_key_here

# Email Configuration (Gmail)
EMAIL_USER=your_email@gmail.com
EMAIL_APP_PASS=your_app_specific_password

# Optional: Admin credentials or other configs
ADMIN_EMAIL=admin@pawfinds.com
```

**Note**: 
- For Gmail, use an [App Password](https://myaccount.google.com/apppasswords) instead of your regular password
- Replace username, password, and cluster details with your MongoDB Atlas credentials

#### 6. Start the Application:

From the root directory:

```bash
npm start
```

This command will:
- Start the Express server on **http://localhost:4000**
- Start the React development server on **http://localhost:3000**
- Both run concurrently in the same terminal

#### Alternative: Start Individually

**Start only the server (development mode with auto-reload):**
```bash
cd server
npm run dev
```

**Start only the client:**
```bash
cd Client
npm start
```

---

## 📁 Project Structure

```
PawFinds-Pet-Adoption-and-Donation-Services/
│
├── Client/                          # React Frontend Application
│   ├── public/                      # Static files
│   ├── src/
│   │   ├── App.js                   # Main app component with routing
│   │   ├── App.css                  # Global styles
│   │   ├── index.js                 # Entry point
│   │   ├── Components/
│   │   │   ├── 404/                 # 404 error page
│   │   │   ├── AdminPanel/          # Admin dashboard components
│   │   │   │   ├── AdminLogin.js    # Admin authentication
│   │   │   │   ├── AdminNavBar.js   # Admin navigation
│   │   │   │   ├── Dashboard.js     # Admin overview
│   │   │   │   ├── PetCards.js      # Pet display
│   │   │   │   ├── AdoptedHistory.js # Track adopted pets
│   │   │   │   ├── AdoptingRequests.js # View adoption requests
│   │   │   │   ├── ApprovedRequests.js # View approved pets
│   │   │   │   ├── PostingPets.js   # Manage posted pets
│   │   │   │   └── FormCard.js      # Form components
│   │   │   ├── AdoptForm/           # Adoption submission form
│   │   │   ├── Auth/                # User login/signup
│   │   │   ├── Contact/             # Contact page
│   │   │   ├── Footer/              # Footer component
│   │   │   ├── Home/                # Landing page
│   │   │   ├── NavBar/              # Navigation bar
│   │   │   ├── Pets/                # Pet listing page
│   │   │   ├── Profile/             # User profile management
│   │   │   └── Services/            # Services information
│   │   ├── Context/
│   │   │   └── AuthContext.js       # Auth context for state
│   │   └── hooks/                   # Custom React hooks
│   │       ├── UseAuthContext.js    # Auth context hook
│   │       ├── useLogin.js          # Login hook
│   │       ├── useLogout.js         # Logout hook
│   │       └── useSignup.js         # Signup hook
│   └── package.json
│
├── server/                          # Express Backend Application
│   ├── server.js                    # Main server entry point
│   ├── package.json
│   ├── .env                         # Environment variables (create manually)
│   ├── Model/                       # Database schemas/models
│   │   ├── UserModel.js             # User schema & methods
│   │   ├── PetModel.js              # Pet schema
│   │   ├── AdoptFormModel.js        # Adoption form schema
│   │   └── OtpModel.js              # OTP verification schema
│   ├── Routes/                      # API endpoints
│   │   ├── UserRoute.js             # User auth routes
│   │   ├── PetRoute.js              # Pet CRUD routes
│   │   ├── AdoptFormRoute.js        # Adoption form routes
│   │   ├── OtpRoute.js              # OTP verification routes
│   │   └── DashboardRoute.js        # Admin dashboard routes
│   ├── Controller/                  # Business logic
│   │   ├── UserController.js        # User operations
│   │   ├── PetController.js         # Pet operations
│   │   ├── AdoptFormController.js   # Adoption form processing
│   │   ├── OtpController.js         # OTP verification logic
│   │   └── Dashboard.js             # Admin statistics
│   ├── Middleware/
│   │   └── requireAuth.js           # JWT authentication middleware
│   └── images/                      # Uploaded pet images
│
└── package.json                     # Root configuration for concurrent execution
```

---

## 📊 Database Models (MongoDB Collections)

### 1. **User Model**
Stores user account information
```javascript
{
  _id: ObjectId,
  name: String,          // User full name
  email: String,         // Unique email
  password: String,      // Bcrypt hashed password
  createdAt: Date,
  updatedAt: Date
}
```

### 2. **Pet Model**
Stores pet listings for adoption
```javascript
{
  _id: ObjectId,
  name: String,          // Pet name
  age: String,           // Pet age
  type: String,          // Dog, Cat, etc.
  area: String,          // Location/area
  justification: String, // Why putting up for adoption
  email: String,         // Owner contact email
  phone: String,         // Owner phone number
  filename: String,      // Pet image filename
  status: String,        // "Pending", "Approved", "Adopted"
  createdAt: Date,
  updatedAt: Date
}
```

### 3. **Adoption Form Model**
Stores adoption requests from users
```javascript
{
  _id: ObjectId,
  email: String,              // Adopter email
  phoneNo: String,            // Adopter phone
  livingSituation: String,    // House/apartment details
  previousExperience: String, // Pet experience level
  familyComposition: String,  // Family info
  petId: String,              // Reference to pet
  createdAt: Date,
  updatedAt: Date
}
```

### 4. **OTP Model**
Stores OTP verification records
```javascript
{
  _id: ObjectId,
  email: String,
  otp: String,               // One-time password
  expiresAt: Date,
  createdAt: Date
}
```

---

## 🔐 Authentication Flow

### User Registration (Signup):
1. User enters name, email, and password
2. Server validates input (email format, password strength)
3. Password is hashed using bcryptjs (salt rounds: 10)
4. User record created in MongoDB
5. Welcome email sent via Nodemailer
6. JWT token generated and returned
7. Token stored in frontend for authenticated requests

### User Login:
1. User enters email and password
2. Email validation against database
3. Password compared with stored hash using bcrypt
4. JWT token generated (expires in 5 days)
5. User can access protected routes with token

### Protected Routes:
- All authenticated endpoints require JWT token in Authorization header
- `requireAuth` middleware verifies token validity
- If token invalid/expired, request rejected with 401 status

---

## 📡 API Endpoints

### Authentication Routes (`/api/otp` & `/` - User Routes)
```
POST /signup              - Register new user
POST /login               - User login
POST /api/otp/send        - Send OTP to email
POST /api/otp/verify      - Verify OTP

PUT /update-profile       - Update user name/email
PUT /update-password      - Change password
```

### Pet Routes (`/pet` - Protected)
```
POST /pet                 - Submit new pet for adoption (with image)
GET /pet                  - Get all approved pets
GET /pet/pending          - Get pending pet submissions
GET /pet/adopted          - Get adopted pets
PUT /pet/:id              - Approve/update pet status
DELETE /pet/:id           - Remove pet listing
```

### Adoption Form Routes (`/form` - Protected)
```
POST /form                - Submit adoption request
GET /form                 - Get user's adoption forms
GET /form/all             - Get all adoption forms (admin)
PUT /form/:id             - Update adoption form status
```

### Dashboard Routes (`/dashboard` - Protected)
```
GET /dashboard/stats      - Get adoption statistics
GET /dashboard/recent     - Get recent submissions
```

---

## 🔧 How the Project Works (Detailed Flow)

### Pet Adoption Flow:

#### Step 1: Pet Owner Posts a Pet
1. Pet owner logs in to the app
2. Navigates to "Services" → "Post Pet Section"
3. Fills form with pet details (name, age, type, area, justification, contact info)
4. Uploads pet image
5. Submits form via `POST /pet` endpoint
6. Backend saves pet with status "Pending"
7. Nodemailer sends confirmation email to owner
8. Pet appears on admin dashboard under "Posting Pets"

#### Step 2: Admin Approves Pet
1. Admin logs into admin panel
2. Views "Posting Pets" section
3. Reviews pet details and image
4. Clicks approve button
5. Backend updates pet status to "Approved"
6. Nodemailer sends approval email to owner
7. Pet now visible on public "Pets" page

#### Step 3: User Browses & Adopts
1. User logs in and navigates to "/pets"
2. Views all approved pets with filtering/sorting
3. Selects a pet and clicks "Adopt"
4. Completes adoption form with living situation, experience, family info
5. Submits via `POST /form` endpoint
6. Form stored in database with petId reference

#### Step 4: Admin Reviews Adoption Request
1. Admin sees adoption request in dashboard
2. Reviews adoption forms for pending requests
3. Views adopter's details and pet information
4. Approves/rejects request
5. If approved, pet status changes to "Adopted"
6. Appears in "Adopted History" section

#### Step 5: User Sees Results
1. User can view their profile
2. Shows adoption history and current requests
3. Notifications about application status

### Key Business Logic:

**Email Notifications:**
- Triggered at critical points: submission, approval, rejection
- Uses Nodemailer with Gmail SMTP
- Templates personalized with user/pet details

**File Upload:**
- Multer middleware processes image upload
- Stores in `server/images/` directory
- Filename referenced in pet model
- Accessible via `/images/` static route

**State Management (Frontend):**
- Redux stores global state (user, pets, forms)
- Redux Thunk handles async API calls
- Auth context manages user authentication state
- Custom hooks (`useLogin`, `useSignup`, `useLogout`) wrap API calls

**Password Security:**
- bcryptjs used for hashing (10 salt rounds)
- Validator.js ensures strong passwords
- Passwords never stored in plain text
- Password comparison uses bcrypt.compare()

---

## 🧪 Testing & Development

### Run Tests:
```bash
cd Client
npm test
```

### Build for Production:
```bash
cd Client
npm run build
```

This creates optimized build in `Client/build/` directory.

### Development Server with Auto-Reload:
```bash
cd server
npm run dev
```

Nodemon will automatically restart server on file changes.

---

## 🐛 Troubleshooting

### Issue: "Cannot connect to MongoDB"
**Solution:**
- Verify MongoDB URI in `.env` file
- Check MongoDB Atlas firewall settings
- Ensure IP address is whitelisted
- Verify database credentials are correct

### Issue: "Email not sending"
**Solution:**
- Enable "Less secure app access" or use App Passwords (Gmail)
- Verify EMAIL_USER and EMAIL_APP_PASS in `.env`
- Check email service configuration in nodemailer setup

### Issue: "CORS errors"
**Solution:**
- Backend already has CORS enabled
- Ensure frontend is on port 3000
- Backend on port 4000
- Check API endpoints in frontend match backend routes

### Issue: "JWT token expired or invalid"
**Solution:**
- Clear browser localStorage
- Logout and login again
- Token expires after 5 days, re-login required

### Issue: "Port already in use"
**Solution:**
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Kill process on port 4000
lsof -ti:4000 | xargs kill -9
```

---

## 📝 Environment Variables Reference

Create a `.env` file in the `server/` directory:

| Variable | Description | Example |
|----------|-------------|---------|
| `mongooseURL` | MongoDB connection string | `mongodb+srv://user:pass@cluster.mongodb.net/pawfinds` |
| `SECRET` | JWT signing secret | `your_super_secret_key_123` |
| `EMAIL_USER` | Gmail account email | `pawfinds@gmail.com` |
| `EMAIL_APP_PASS` | Gmail app password | `xxxx xxxx xxxx xxxx` |

---

## 🚢 Deployment

### Frontend (Netlify/Vercel):
```bash
cd Client
npm run build
# Deploy 'build' folder to Netlify/Vercel
```

### Backend (Heroku/Railway):
```bash
# Update .env with production MongoDB URI
# Push to hosting platform
git push heroku main
```

---

## 📄 License

This project is open source and available under the MIT License.

---

## 👥 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

## 📞 Support

For issues or questions:
- Check existing GitHub issues
- Create a new issue with detailed description
- Contact the development team

---

## 🎯 Future Enhancements

- [ ] Advanced search and filtering for pets
- [ ] Payment integration for donations
- [ ] Pet tracking with GPS
- [ ] Mobile app version
- [ ] Video pet profiles
- [ ] Pet insurance information
- [ ] Veterinary partner network
- [ ] Pet health records management
- [ ] Community forum/blog
- [ ] Ratings and reviews system

---

**Last Updated:** June 2026  
**Version:** 1.0.0
