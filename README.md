# 🎓 College Placement Management System (CPMS)

A comprehensive MERN stack application that streamlines and automates the entire college placement process for students, companies, and administrators.

![CPMS Banner](https://img.shields.io/badge/MERN-Stack-blue) ![License](https://img.shields.io/badge/license-MIT-green)

## 🌟 Features

### 🧑‍🎓 Student Module
- **Profile Management**: Complete profile with academic details, skills, projects, and certifications
- **Resume Upload**: PDF resume upload with AI-powered parsing to auto-detect skills and information
- **Skill Portfolio**: Add certifications, projects, achievements, and competitive programming profiles
- **Job Tracking**: View eligible jobs based on CGPA, branch, and other criteria
- **Application Dashboard**: Track application status (Applied/Shortlisted/Rejected/Selected)
- **Notifications**: Real-time alerts for new jobs, application updates, and placement drives
- **Profile Completion Tracker**: Visual indicator of profile completion percentage

### 🏢 Company Module
- **Company Registration**: Self-registration with admin verification
- **Job Posting**: Create detailed job postings with eligibility criteria
- **Placement Drive Management**: Schedule and manage multi-round placement drives
- **Applicant Tracking**: View and manage job applications
- **Automated Notifications**: Send bulk notifications to eligible students
- **Company Analytics**: Track hiring statistics and performance

### 🧑‍💼 Admin/Placement Officer Module
- **User Management**: Add, edit, and remove students, companies, and staff
- **Company Verification**: Approve company registrations
- **Analytics Dashboard**: 
  - Placement statistics (placed vs unplaced)
  - Branch-wise analytics
  - Package distribution charts
  - Trend analysis
- **Report Generation**: Export placement reports in PDF/CSV format
- **Broadcast Notifications**: Send announcements via email and in-app notifications
- **Audit Logs**: Complete activity tracking for security and compliance

### 📊 Advanced Analytics
- AI Resume Screening (skill extraction and analysis)
- Placement prediction models
- Skill gap analysis
- Hiring trend analysis
- Interactive charts and visualizations

### 💬 Communication Features
- Real-time notification system
- Email integration for important updates
- Centralized notification center
- Role-based messaging

### 🧠 Interview Preparation
- Mock tests and quizzes (Aptitude, Technical, Coding)
- Interview experience repository
- Performance tracking and analytics
- Skill-based test recommendations

### 🔐 Security Features
- JWT-based authentication
- Role-based access control (Student/Company/Admin/Coordinator)
- Password hashing with bcrypt
- Two-factor authentication (2FA) for admin users
- Complete audit logging
- Rate limiting for API protection
- Secure file upload with Cloudinary

### 🎨 UI/UX Features
- Modern, responsive design with Tailwind CSS
- Dark mode support
- Smooth animations with Framer Motion
- Mobile-friendly interface
- Accessible design (WCAG compliant)

## 🏗️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web application framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Nodemailer** - Email service
- **Socket.io** - Real-time communication
- **Cloudinary** - File storage
- **PDF-Parse** - Resume parsing
- **Natural** - NLP for resume analysis
- **Speakeasy** - Two-factor authentication
- **Winston** - Logging

### Frontend
- **React** - UI library
- **React Router** - Navigation
- **Axios** - HTTP client
- **React Query** - Data fetching
- **Tailwind CSS** - Styling
- **Chart.js** - Data visualization
- **Framer Motion** - Animations
- **React Hook Form** - Form management
- **React Hot Toast** - Notifications
- **Zustand** - State management

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Backend Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd cpms
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Create `.env` file in the backend directory:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/cpms
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=7d
NODE_ENV=development

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_specific_password

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

FRONTEND_URL=http://localhost:3000
```

5. Start MongoDB:
```bash
# For Windows
mongod

# For Linux/Mac
sudo systemctl start mongod
```

6. Run the backend server:
```bash
# Development mode
npm run dev

# Production mode
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install frontend dependencies:
```bash
npm install
```

3. Create `.env` file in the frontend directory:
```bash
REACT_APP_API_URL=http://localhost:5000/api
```

4. Start the frontend development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## 🚀 Usage

### Default Admin Account
After setting up, create an admin account by registering with role='admin' or use MongoDB to directly create one:

```javascript
// Use MongoDB shell or Compass
db.users.insertOne({
  email: "admin@cpms.com",
  password: "$2a$10$hashed_password", // Use bcrypt to hash
  role: "admin",
  isVerified: true,
  isActive: true
})
```

### User Roles

1. **Student**
   - Register with student credentials
   - Complete profile
   - Upload resume
   - Browse and apply for jobs
   - Track applications

2. **Company**
   - Register as company
   - Wait for admin verification
   - Post jobs
   - Manage placement drives
   - Review applications

3. **Admin**
   - Manage all users
   - Verify companies
   - View analytics
   - Generate reports
   - Send broadcasts

## 📁 Project Structure

```
cpms/
├── backend/
│   ├── src/
│   │   ├── config/          # Database and app configuration
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/      # Authentication, error handling
│   │   ├── models/          # Mongoose models
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   └── utils/           # Helper functions
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── context/         # React context
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── utils/           # Helper functions
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── tailwind.config.js
│
└── README.md
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/2fa/enable` - Enable 2FA
- `POST /api/auth/2fa/verify` - Verify 2FA

### Students
- `GET /api/students/profile` - Get student profile
- `PUT /api/students/profile` - Update profile
- `POST /api/students/resume` - Upload resume
- `POST /api/students/skills` - Add skill
- `GET /api/students/eligible-jobs` - Get eligible jobs
- `GET /api/students/dashboard` - Get dashboard stats

### Jobs
- `GET /api/jobs` - Get all jobs
- `POST /api/jobs` - Create job (Company/Admin)
- `GET /api/jobs/:id` - Get job details
- `POST /api/jobs/:id/apply` - Apply for job
- `GET /api/jobs/:id/applicants` - Get applicants

### Admin
- `GET /api/admin/students` - Get all students
- `GET /api/admin/companies` - Get all companies
- `PUT /api/admin/companies/:id/verify` - Verify company
- `GET /api/admin/analytics` - Get analytics
- `GET /api/admin/reports/placement` - Generate report
- `POST /api/admin/broadcast` - Broadcast notification

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 📈 Future Enhancements

- [ ] AI-powered resume builder
- [ ] Video interview integration
- [ ] Mobile application (React Native)
- [ ] Advanced skill assessment tools
- [ ] Alumni network and mentorship
- [ ] Integration with LinkedIn API
- [ ] Automated interview scheduling
- [ ] Blockchain-based certificate verification
- [ ] Advanced chatbot with NLP
- [ ] Gamification features

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Authors

- Your Name - Initial work

## 🙏 Acknowledgments

- Thanks to all contributors
- Inspired by modern placement management needs
- Built with love for educational institutions

## 📞 Support

For support, email support@cpms.com or join our Slack channel.

## 🐛 Bug Reports

If you find a bug, please open an issue on GitHub with:
- Description of the bug
- Steps to reproduce
- Expected behavior
- Screenshots (if applicable)

## 📝 Changelog

### Version 1.0.0 (2024)
- Initial release
- Complete MERN stack implementation
- All core features implemented
- Responsive design with dark mode
- Comprehensive authentication and authorization
- Analytics and reporting
- Resume parsing and AI features

---

Made with ❤️ for better campus placements
