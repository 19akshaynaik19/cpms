# College Placement Management System (CPMS)

A comprehensive MERN stack application that streamlines and automates the entire college placement process for students, companies, and administrators.

## 🚀 Features

### Core Modules

#### 🧑‍🎓 Student Module
- Student profile creation and management
- Academic details tracking (CGPA, backlogs, branch, semester)
- Resume upload with parsing capabilities
- Skill portfolio management
- Eligibility tracker for job matching
- Student dashboard with application status tracking

#### 🏢 Company Module
- Company registration and verification
- Company profile management
- Job posting functionality with detailed requirements
- Placement drive management
- Application tracking and candidate management

#### 🧑‍💼 Admin Module
- Full user management system
- Placement statistics and analytics
- Drive creation and coordination
- Reports and data export capabilities
- Communication tools for announcements

### Advanced Features
- **AI Resume Screening**: Automatic resume analysis
- **Placement Prediction**: ML-based placement chance prediction
- **Skill Gap Analysis**: Personalized upskilling recommendations
- **Real-time Communication**: Chat system and notifications
- **Interview Preparation**: Mock tests and practice resources
- **Analytics Dashboard**: Comprehensive placement insights

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Socket.io** for real-time communication
- **Cloudinary** for file uploads
- **Nodemailer** for email services

### Frontend
- **React** with TypeScript
- **Material-UI** for UI components
- **React Router** for navigation
- **Axios** for API calls
- **Socket.io-client** for real-time features
- **Recharts** for data visualization

## 📁 Project Structure

```
cpms/
├── cpms-backend/          # Backend API
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── middleware/        # Custom middleware
│   ├── utils/             # Utility functions
│   └── server.js          # Main server file
├── cpms-frontend/         # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   ├── services/      # API services
│   │   ├── types/         # TypeScript types
│   │   └── utils/         # Utility functions
│   └── public/            # Static assets
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cpms
   ```

2. **Install backend dependencies**
   ```bash
   cd cpms-backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../cpms-frontend
   npm install
   ```

4. **Environment Setup**
   
   Backend (cpms-backend/.env):
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/cpms
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRE=7d
   CLIENT_URL=http://localhost:3000
   ```

   Frontend (cpms-frontend/.env):
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_SOCKET_URL=http://localhost:5000
   ```

### Running the Application

1. **Start MongoDB**
   ```bash
   mongod
   ```

2. **Start the backend server**
   ```bash
   cd cpms-backend
   npm run dev
   ```

3. **Start the frontend development server**
   ```bash
   cd cpms-frontend
   npm start
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000/api

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

### Students
- `GET /api/students/profile` - Get student profile
- `PUT /api/students/profile` - Update student profile
- `POST /api/students/resume` - Upload resume
- `GET /api/students/jobs` - Get available jobs
- `POST /api/students/apply` - Apply for job
- `GET /api/students/applications` - Get applications
- `GET /api/students/dashboard` - Get dashboard data

### Companies
- `GET /api/companies/profile` - Get company profile
- `PUT /api/companies/profile` - Update company profile
- `POST /api/companies/jobs` - Create job posting
- `GET /api/companies/jobs` - Get company jobs
- `GET /api/companies/applications` - Get applications

### Admin
- `GET /api/admin/dashboard` - Get admin dashboard
- `GET /api/admin/students` - Get all students
- `GET /api/admin/companies` - Get all companies
- `PUT /api/admin/companies/:id/verify` - Verify company

### Public
- `GET /api/jobs` - Get all jobs
- `GET /api/jobs/:id` - Get job by ID
- `GET /api/drives` - Get placement drives

## 🔐 Authentication & Security

- JWT-based authentication
- Role-based access control (Student, Company, Admin)
- Password hashing with bcrypt
- Input validation and sanitization
- CORS configuration
- Helmet for security headers

## 📈 Features Implementation Status

- ✅ Project setup and structure
- ✅ Backend API with authentication
- ✅ Database models and relationships
- ✅ Frontend routing and basic components
- ✅ User registration and login
- ✅ Basic job listing and filtering
- 🔄 Student dashboard (in progress)
- 🔄 Company dashboard (in progress)
- 🔄 Admin dashboard (in progress)
- 🔄 Real-time features (pending)
- 🔄 File upload functionality (pending)
- 🔄 Advanced analytics (pending)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support, email support@cpms.com or create an issue in the repository.

## 🙏 Acknowledgments

- Material-UI for the component library
- MongoDB for the database
- Express.js for the backend framework
- React for the frontend framework
