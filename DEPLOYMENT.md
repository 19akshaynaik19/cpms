# 🚀 Deployment Guide

This guide covers deploying the College Placement Management System to production environments.

## Table of Contents
- [Prerequisites](#prerequisites)
- [Backend Deployment](#backend-deployment)
- [Frontend Deployment](#frontend-deployment)
- [Database Setup](#database-setup)
- [Environment Configuration](#environment-configuration)
- [Security Considerations](#security-considerations)

## Prerequisites

- Node.js v14+ installed
- MongoDB Atlas account (or self-hosted MongoDB)
- Cloudinary account for file storage
- Email service (Gmail, SendGrid, etc.)
- Domain name (optional but recommended)

## Backend Deployment

### Option 1: Heroku

1. Install Heroku CLI:
```bash
npm install -g heroku
```

2. Login to Heroku:
```bash
heroku login
```

3. Create a new Heroku app:
```bash
cd backend
heroku create cpms-backend
```

4. Set environment variables:
```bash
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_jwt_secret
heroku config:set CLOUDINARY_CLOUD_NAME=your_cloud_name
heroku config:set CLOUDINARY_API_KEY=your_api_key
heroku config:set CLOUDINARY_API_SECRET=your_api_secret
heroku config:set SMTP_HOST=smtp.gmail.com
heroku config:set SMTP_USER=your_email
heroku config:set SMTP_PASS=your_password
heroku config:set FRONTEND_URL=https://your-frontend-url.com
```

5. Deploy:
```bash
git push heroku main
```

### Option 2: AWS EC2

1. Launch an EC2 instance (Ubuntu 20.04 recommended)

2. SSH into your instance:
```bash
ssh -i your-key.pem ubuntu@your-ec2-ip
```

3. Install Node.js and PM2:
```bash
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g pm2
```

4. Clone and setup your application:
```bash
git clone <your-repo-url>
cd cpms/backend
npm install
```

5. Create .env file with production values

6. Start with PM2:
```bash
pm2 start server.js --name cpms-backend
pm2 startup
pm2 save
```

7. Setup Nginx as reverse proxy:
```bash
sudo apt-get install nginx
sudo nano /etc/nginx/sites-available/cpms
```

Add configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/cpms /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Option 3: DigitalOcean App Platform

1. Create account on DigitalOcean
2. Click "Create" → "App"
3. Connect your GitHub repository
4. Select the backend directory
5. Configure environment variables
6. Click "Deploy"

## Frontend Deployment

### Option 1: Vercel (Recommended)

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
cd frontend
vercel
```

3. Set environment variables in Vercel dashboard:
- `REACT_APP_API_URL`: Your backend URL

4. Deploy to production:
```bash
vercel --prod
```

### Option 2: Netlify

1. Install Netlify CLI:
```bash
npm install -g netlify-cli
```

2. Build the app:
```bash
cd frontend
npm run build
```

3. Deploy:
```bash
netlify deploy --prod
```

4. Set environment variables in Netlify dashboard

### Option 3: AWS S3 + CloudFront

1. Build the app:
```bash
cd frontend
npm run build
```

2. Create S3 bucket and upload build files

3. Configure bucket for static website hosting

4. Create CloudFront distribution pointing to S3 bucket

5. Update DNS to point to CloudFront

## Database Setup

### MongoDB Atlas

1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

2. Create a new cluster (Free tier available)

3. Create a database user

4. Whitelist IP addresses (or allow all for production)

5. Get connection string:
```
mongodb+srv://username:password@cluster.mongodb.net/cpms?retryWrites=true&w=majority
```

6. Use this as your `MONGODB_URI` in backend

### Self-Hosted MongoDB

1. Install MongoDB on your server:
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-5.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/5.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-5.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
```

2. Start MongoDB:
```bash
sudo systemctl start mongod
sudo systemctl enable mongod
```

3. Secure MongoDB:
```bash
mongosh
use admin
db.createUser({
  user: "admin",
  pwd: "strongpassword",
  roles: ["root"]
})
```

## Environment Configuration

### Production .env (Backend)

```env
NODE_ENV=production
PORT=5000

# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/cpms

# JWT
JWT_SECRET=your_very_strong_random_secret_key_here
JWT_EXPIRE=7d

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@yourcompany.com
SMTP_PASS=app_specific_password

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Frontend
FRONTEND_URL=https://cpms.yourcompany.com

# Security
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
TWO_FACTOR_APP_NAME=CPMS
```

### Production .env (Frontend)

```env
REACT_APP_API_URL=https://api.yourcompany.com/api
```

## Security Considerations

### 1. Environment Variables
- Never commit .env files to Git
- Use strong, random values for JWT_SECRET
- Rotate secrets regularly

### 2. HTTPS
- Always use HTTPS in production
- Get free SSL certificates from Let's Encrypt:
```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

### 3. Database Security
- Use strong passwords
- Enable MongoDB authentication
- Restrict IP access
- Regular backups

### 4. API Security
- Rate limiting enabled
- CORS configured properly
- Helmet.js for security headers
- Input validation on all endpoints

### 5. File Upload Security
- Cloudinary automatically handles file validation
- Limit file sizes
- Scan uploaded files for malware

### 6. Monitoring
- Setup error tracking (Sentry)
- Monitor server resources
- Setup alerts for downtime

## Performance Optimization

### Backend
1. Enable compression
2. Use caching (Redis recommended)
3. Database indexing
4. Load balancing for high traffic

### Frontend
1. Code splitting
2. Lazy loading
3. Image optimization
4. CDN for static assets

## Backup Strategy

### Database Backups
```bash
# MongoDB backup
mongodump --uri="mongodb+srv://user:pass@cluster.mongodb.net/cpms" --out=/backup/$(date +%Y%m%d)

# Automated daily backups
0 2 * * * /usr/bin/mongodump --uri="$MONGODB_URI" --out=/backup/$(date +\%Y\%m\%d)
```

### Application Backups
- Use Git for version control
- Regular snapshots of server
- Store environment variables securely

## Monitoring and Logging

### Setup PM2 Monitoring
```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

### Application Monitoring
- Use PM2 Plus for advanced monitoring
- Setup error tracking with Sentry
- Monitor API response times
- Track user analytics

## Scaling

### Horizontal Scaling
- Use load balancer (Nginx, AWS ALB)
- Deploy multiple instances
- Session management with Redis

### Vertical Scaling
- Upgrade server resources
- Optimize database queries
- Use caching extensively

## Troubleshooting

### Common Issues

1. **Backend not connecting to MongoDB**
   - Check MONGODB_URI format
   - Verify IP whitelist
   - Check network connectivity

2. **CORS errors**
   - Verify FRONTEND_URL in backend .env
   - Check CORS middleware configuration

3. **File upload failing**
   - Verify Cloudinary credentials
   - Check file size limits
   - Ensure proper permissions

4. **Email not sending**
   - Verify SMTP credentials
   - Check spam folder
   - Use app-specific passwords for Gmail

## Support

For deployment issues:
- Check logs: `pm2 logs cpms-backend`
- Monitor server: `pm2 monit`
- Review documentation
- Contact support team

---

🎉 Congratulations! Your CPMS is now deployed to production!
