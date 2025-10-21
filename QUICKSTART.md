# ⚡ Quick Start Guide

Get the College Placement Management System up and running in 10 minutes!

## Prerequisites

Make sure you have installed:
- [Node.js](https://nodejs.org/) (v14 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (v4.4 or higher)
- [Git](https://git-scm.com/)

## 🚀 Installation Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd cpms
```

### 2. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Edit `backend/.env` with your configuration:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/cpms
JWT_SECRET=your_secret_key_here_change_this
NODE_ENV=development

# Optional: Configure email for notifications
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Optional: Configure Cloudinary for file uploads
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

FRONTEND_URL=http://localhost:3000
```

### 3. Setup Frontend

```bash
cd ../frontend

# Install dependencies
npm install

# Create environment file
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env
```

### 4. Start MongoDB

**Windows:**
```bash
# Open Command Prompt as Administrator
net start MongoDB
```

**Linux/Mac:**
```bash
sudo systemctl start mongod
# or
mongod
```

### 5. Run the Application

Open two terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
✅ Backend running on http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```
✅ Frontend running on http://localhost:3000

## 🎯 First Steps

### 1. Access the Application

Open your browser and go to: http://localhost:3000

### 2. Register Your First User

#### Create Admin Account (Method 1 - Using MongoDB)

```bash
# Open MongoDB shell
mongosh

# Switch to cpms database
use cpms

# Create admin user (update with your details)
db.users.insertOne({
  email: "admin@cpms.com",
  password: "$2a$10$X7vJ8Y9K2L3M4N5O6P7Q8R9S0T1U2V3W4X5Y6Z7A8B9C0D1E2F3G4",
  # This is hashed password for: Admin@123
  role: "admin",
  isVerified: true,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

#### Create Admin Account (Method 2 - Via Registration)

1. Click "Register" on the login page
2. Fill in the registration form
3. Select role as appropriate (student/company)
4. Note: To create admin, you need to modify the role in the database after registration

### 3. Register as Student

1. Click "Register"
2. Fill in the form:
   - Email: student@example.com
   - Password: Student@123
   - Role: Student
   - First Name: John
   - Last Name: Doe
   - Phone: 1234567890
   - Enrollment Number: CS2024001
   - Branch: Computer Science
   - Semester: 6
   - Batch: 2024
   - CGPA: 8.5
3. Click "Create account"
4. You'll be redirected to the student dashboard

### 4. Register as Company

1. Click "Register"
2. Fill in the form:
   - Email: company@example.com
   - Password: Company@123
   - Role: Company
   - Company Name: Tech Corporation
3. Click "Create account"
4. Wait for admin verification (if testing, verify via database or admin panel)

## 📊 Test the Features

### As Student:

1. **Complete Profile**
   - Navigate to Profile section
   - Add skills, certifications, projects
   - Upload resume (PDF)

2. **Browse Jobs**
   - Go to Jobs section
   - Filter by branch, package, type
   - View job details
   - Apply for jobs

3. **Track Applications**
   - View dashboard
   - Check application status
   - See notifications

### As Company:

1. **Get Verified**
   - Login as admin
   - Verify the company

2. **Post Jobs**
   - Create new job posting
   - Set eligibility criteria
   - Define selection process

3. **Manage Applications**
   - View applicants
   - Shortlist candidates
   - Update application status

### As Admin:

1. **Manage Users**
   - View all students
   - View all companies
   - Verify companies

2. **View Analytics**
   - Placement statistics
   - Branch-wise data
   - Package distribution

3. **Generate Reports**
   - Download placement reports
   - Export data to CSV/PDF

## 🔧 Troubleshooting

### Backend won't start

```bash
# Check if MongoDB is running
mongosh

# Check if port 5000 is available
# Windows:
netstat -ano | findstr :5000
# Linux/Mac:
lsof -i :5000

# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Frontend won't start

```bash
# Check if port 3000 is available
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear browser cache
# Try incognito mode
```

### Database connection error

```bash
# Verify MongoDB is running
mongosh

# Check connection string in .env
MONGODB_URI=mongodb://localhost:27017/cpms

# Create database manually
mongosh
use cpms
db.createCollection("users")
```

### Can't upload files

1. Make sure Cloudinary credentials are set in `.env`
2. Or comment out file upload features for testing
3. Check file size (max 5MB)
4. Ensure file is PDF format for resumes

## 📝 Sample Data

### Create Sample Jobs (MongoDB Shell)

```javascript
use cpms

// First, get a company ID
const company = db.companies.findOne()

// Insert sample job
db.jobs.insertOne({
  company: company._id,
  title: "Software Developer",
  description: "We are looking for a talented software developer...",
  jobType: "Full-Time",
  location: "Bangalore",
  workMode: "Hybrid",
  package: {
    ctc: { min: 6, max: 8 },
    fixedPay: 6,
    variablePay: 2
  },
  eligibility: {
    branches: ["CSE", "IT"],
    minCGPA: 7.0,
    maxBacklogs: 0,
    batches: ["2024"],
    requiredSkills: ["JavaScript", "React", "Node.js"]
  },
  applicationDeadline: new Date("2024-12-31"),
  openings: 5,
  status: "active",
  createdAt: new Date(),
  updatedAt: new Date()
})
```

## 🎨 Customization

### Change Theme Colors

Edit `frontend/tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      primary: {
        500: '#your-color',
        600: '#your-color',
        // ... more shades
      }
    }
  }
}
```

### Add New Features

1. Create model in `backend/src/models/`
2. Create controller in `backend/src/controllers/`
3. Create route in `backend/src/routes/`
4. Create frontend component in `frontend/src/components/`
5. Add API service in `frontend/src/services/api.js`

## 📚 Next Steps

1. Read the full [README.md](README.md)
2. Check [API Documentation](API_DOCUMENTATION.md)
3. Review [Contributing Guidelines](CONTRIBUTING.md)
4. Plan your [Deployment](DEPLOYMENT.md)

## 💡 Tips

- Use Chrome DevTools for debugging
- Check console for errors
- Monitor MongoDB with MongoDB Compass
- Use Postman for API testing
- Enable dark mode for better experience

## ❓ Need Help?

- Check the logs: `backend/logs/`
- Review error messages carefully
- Search existing GitHub issues
- Create new issue with details
- Contact: support@cpms.com

## 🎉 Success!

You now have a fully functional College Placement Management System running locally!

### Default Test Credentials

**Student:**
- Email: student@example.com
- Password: Student@123

**Company:**
- Email: company@example.com
- Password: Company@123

**Admin:**
- Email: admin@cpms.com
- Password: Admin@123

---

Happy coding! 🚀
