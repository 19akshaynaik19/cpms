# College Placement Management System (CPMS)

A comprehensive MERN stack application that streamlines and automates the entire college placement process for students, companies, and administrators.

## 🚀 Features

### 🧑‍🎓 Student Module
- **Profile Management**: Complete academic and professional profile creation
- **Resume Upload & Parsing**: AI-powered resume analysis and skill extraction
- **Job Matching**: Smart job recommendations based on profile and preferences
- **Application Tracking**: Real-time status updates and progress monitoring
- **Dashboard**: Personalized dashboard with upcoming deadlines and notifications
- **Interview Preparation**: Access to mock tests, coding practice, and resources

### 🏢 Company Module
- **Company Profile**: Comprehensive company information and verification
- **Job Posting**: Advanced job creation with detailed eligibility criteria
- **Application Management**: Streamlined candidate review and selection process
- **Interview Scheduling**: Automated interview coordination and feedback collection
- **Analytics**: Detailed recruitment analytics and performance metrics
- **Communication**: Direct messaging with candidates and placement officers

### 🧑‍💼 Admin Module
- **User Management**: Complete control over students, companies, and staff
- **Verification System**: Company verification and approval workflow
- **Analytics Dashboard**: Comprehensive placement statistics and trends
- **Bulk Communications**: Mass notifications and announcements
- **Report Generation**: Detailed placement reports and data export
- **System Configuration**: Platform settings and customization

### 📊 Advanced Features
- **AI Resume Screening**: Automated skill matching and gap analysis
- **Placement Prediction**: ML-based placement probability assessment
- **Real-time Chat**: Integrated messaging system for all stakeholders
- **Notification System**: Multi-channel notifications (email, SMS, in-app)
- **Document Management**: Secure file storage and verification
- **Mobile Responsive**: Fully responsive design for all devices

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT with role-based access control
- **File Storage**: Cloudinary integration
- **Real-time**: Socket.IO for live updates
- **Email**: Nodemailer for notifications
- **Security**: Helmet, CORS, rate limiting, input validation

### Frontend
- **Framework**: React 18 with hooks
- **State Management**: Redux Toolkit + Context API
- **Routing**: React Router v6
- **Styling**: Tailwind CSS with custom components
- **Forms**: React Hook Form with validation
- **HTTP Client**: Axios with interceptors
- **Real-time**: Socket.IO client
- **Notifications**: React Hot Toast
- **Charts**: Recharts for analytics

### Additional Tools
- **Resume Parsing**: PDF-parse, Mammoth for document processing
- **File Upload**: Multer with Cloudinary
- **Data Validation**: Express Validator
- **API Documentation**: Comprehensive route documentation
- **Error Handling**: Centralized error management
- **Logging**: Morgan for request logging

## 📁 Project Structure

```
cpms/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   └── upload.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Student.js
│   │   ├── Company.js
│   │   ├── Job.js
│   │   ├── Notification.js
│   │   └── Chat.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── student.js
│   │   ├── company.js
│   │   ├── admin.js
│   │   ├── job.js
│   │   ├── application.js
│   │   ├── notification.js
│   │   ├── analytics.js
│   │   └── chat.js
│   ├── socket/
│   │   └── socketHandler.js
│   ├── utils/
│   │   ├── cloudinary.js
│   │   ├── email.js
│   │   ├── jwt.js
│   │   ├── resumeParser.js
│   │   └── seedAdmin.js
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   ├── common/
│   │   │   └── layouts/
│   │   ├── contexts/
│   │   │   ├── AuthContext.js
│   │   │   └── SocketContext.js
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── public/
│   │   │   ├── student/
│   │   │   ├── company/
│   │   │   ├── admin/
│   │   │   └── shared/
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── store/
│   │   │   ├── slices/
│   │   │   └── store.js
│   │   ├── utils/
│   │   │   ├── auth.js
│   │   │   └── constants.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cpms
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   
   # Copy environment variables
   cp .env.example .env
   
   # Update .env with your configuration
   # - MongoDB connection string
   # - JWT secrets
   # - Cloudinary credentials
   # - Email service credentials
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Configuration**

   Update `backend/.env` with your settings:
   ```env
   MONGODB_URI=mongodb://localhost:27017/cpms
   JWT_SECRET=your_jwt_secret_key
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   EMAIL_HOST=smtp.gmail.com
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   ADMIN_EMAIL=admin@college.edu
   ADMIN_PASSWORD=admin123
   ```

5. **Start the Application**

   Backend (Terminal 1):
   ```bash
   cd backend
   npm run dev
   ```

   Frontend (Terminal 2):
   ```bash
   cd frontend
   npm start
   ```

6. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - Health Check: http://localhost:5000/api/health

## 👥 Default Users

The system automatically creates an admin user on first startup:

- **Email**: admin@college.edu
- **Password**: admin123
- **Role**: Administrator

## 🔐 Authentication & Authorization

### User Roles
- **Student**: Access to job search, applications, and profile management
- **Company**: Job posting, candidate management, and analytics
- **Admin**: Full system access, user management, and analytics
- **Coordinator**: Placement coordination and drive management

### Security Features
- JWT-based authentication with refresh tokens
- Role-based access control (RBAC)
- Password hashing with bcrypt
- Rate limiting and request validation
- Two-factor authentication support
- Activity logging and audit trails

## 📱 API Documentation

### Authentication Endpoints
```
POST   /api/auth/register     - User registration
POST   /api/auth/login        - User login
POST   /api/auth/logout       - User logout
GET    /api/auth/me          - Get current user
POST   /api/auth/forgot-password - Password reset request
PUT    /api/auth/reset-password/:token - Reset password
```

### Student Endpoints
```
GET    /api/student/profile           - Get student profile
PUT    /api/student/profile           - Update student profile
POST   /api/student/upload-resume     - Upload resume
GET    /api/student/eligible-jobs     - Get eligible jobs
POST   /api/student/apply/:jobId      - Apply for job
GET    /api/student/applications      - Get applications
GET    /api/student/dashboard         - Get dashboard data
```

### Company Endpoints
```
GET    /api/company/profile           - Get company profile
PUT    /api/company/profile           - Update company profile
POST   /api/company/jobs              - Create job posting
GET    /api/company/jobs              - Get company jobs
GET    /api/company/jobs/:id/applications - Get job applications
PUT    /api/company/jobs/:jobId/applications/:appId - Update application
GET    /api/company/dashboard         - Get company dashboard
```

### Admin Endpoints
```
GET    /api/admin/dashboard           - Get admin dashboard
GET    /api/admin/users               - Get all users
PUT    /api/admin/users/:id/status    - Update user status
GET    /api/admin/company-verifications - Get verification requests
PUT    /api/admin/companies/:id/verify - Verify company
GET    /api/admin/analytics/placements - Get placement analytics
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/cpms` |
| `JWT_SECRET` | JWT signing secret | Required |
| `JWT_EXPIRE` | JWT expiration time | `7d` |
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment mode | `development` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | Required for file uploads |
| `EMAIL_HOST` | SMTP server host | Required for notifications |
| `ADMIN_EMAIL` | Default admin email | `admin@college.edu` |

### Database Configuration

The application uses MongoDB with the following collections:
- `users` - User accounts and authentication
- `students` - Student profiles and academic data
- `companies` - Company profiles and verification info
- `jobs` - Job postings and requirements
- `notifications` - System notifications
- `chats` - Real-time messaging data

## 📊 Features in Detail

### Resume Parsing
- Automatic skill extraction from PDF/DOCX resumes
- CGPA and experience detection
- Project and certification identification
- Contact information parsing

### Job Matching Algorithm
- Skills-based matching with weighted scoring
- Academic eligibility filtering
- Location and preference matching
- Company rating and feedback integration

### Analytics Dashboard
- Placement rate by branch and batch
- Package distribution analysis
- Company participation trends
- Student performance metrics

### Real-time Features
- Live chat messaging
- Instant notifications
- Application status updates
- Interview scheduling alerts

## 🧪 Testing

Run backend tests:
```bash
cd backend
npm test
```

Run frontend tests:
```bash
cd frontend
npm test
```

## 📈 Performance Optimizations

- Database indexing for fast queries
- Image optimization with Cloudinary
- API response caching
- Lazy loading for frontend components
- Pagination for large datasets
- Compressed API responses

## 🔒 Security Measures

- Input validation and sanitization
- SQL injection prevention
- XSS protection with Helmet
- CORS configuration
- Rate limiting
- File upload restrictions
- Secure password policies

## 🚀 Deployment

### Production Build

Backend:
```bash
cd backend
npm start
```

Frontend:
```bash
cd frontend
npm run build
```

### Docker Deployment (Optional)

Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  mongodb:
    image: mongo:5
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db

  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - MONGODB_URI=mongodb://mongodb:27017/cpms
    depends_on:
      - mongodb

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  mongodb_data:
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation wiki

## 🎯 Roadmap

### Upcoming Features
- [ ] Mobile application (React Native)
- [ ] Advanced AI recommendations
- [ ] Video interview integration
- [ ] Blockchain-based certificate verification
- [ ] Multi-language support
- [ ] Advanced reporting dashboard
- [ ] Integration with external job boards
- [ ] Alumni network features

### Version History
- **v1.0.0** - Initial release with core features
- **v1.1.0** - Enhanced analytics and reporting
- **v1.2.0** - Mobile responsiveness improvements
- **v2.0.0** - AI-powered features and advanced matching

---

**Built with ❤️ for educational institutions and students worldwide.**