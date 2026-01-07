# CertX - Certificate Verification System

A modern certificate management platform where users can upload, generate, store, verify, and download certificates with QR code technology.

## 🚀 Features

### For Users
- **Upload Certificates** - Store your existing certificates securely
- **Generate Certificates** - Create new certificates with professional templates
- **Download Certificates** - Download certificates anytime with QR codes
- **Verify Certificates** - Public verification using certificate ID or QR code
- **Manage Dashboard** - Track all your certificates in one place

### System Features
- 🔐 **Secure Authentication** - JWT-based user authentication
- 📱 **QR Code Integration** - Every certificate includes QR code for instant verification
- ☁️ **Cloud Storage** - Certificates stored on Cloudinary
- 📧 **Email Notifications** - Automatic emails for certificate issuance
- 📊 **Analytics** - Track verification counts and certificate stats
- 🎨 **Beautiful UI** - Modern, responsive design with Tailwind CSS

## 🛠️ Tech Stack

### Backend
- **Node.js & Express** - Server framework
- **MongoDB** - Database
- **Cloudinary** - Image storage
- **Nodemailer** - Email service
- **Canvas** - Certificate image generation
- **QRCode** - QR code generation

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Axios** - API calls
- **Lucide React** - Icons

## 📦 Quick Setup

### Prerequisites
- Node.js v18 or higher
- MongoDB (local or Atlas)
- Cloudinary account
- Gmail account (for emails)

### Installation

**Backend:**
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your credentials
npm run dev
```

**Frontend (new terminal):**
```bash
### Environment Variables

**server/.env:**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/certx
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173

# Cloudinary (get from cloudinary.com/console)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Gmail (use App Password)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM=your-email@gmail.com
```

**client/.env:**
```env
VITE_API_URL=http://localhost:5000
```

**Access:** 
- Frontend: http://localhost:5173
- Backend: http://localhost:5000
# Start frontend
npm run dev
```

Frontend runs on `http://localhost:5173`

## 🎯 Usage Guide

### 1. Register Account
- Visit `http://localhost:5173`
- Click "Get Started" or "Register"
- Fill in your details (name, email, password)
- Check your email for verification

### 2. Login
- Use your email and password
- You'll be redirected to the dashboard

### 3. Upload Existing Certificate
- Click "Upload Certificate" on dashboard
- Fill in certificate details (name, course, date)
- Optionally upload certificate image
- System generates QR code and stores it

### 4. Generate New Certificate
- Click "Generate New" on dashboard
- Enter recipient details and course info
- System creates professional certificate with QR code
- Certificate sent via email

### 5. Download Certificate
- View your certificates on dashboard
- Click "Download" button
- Certificate saved with embedded QR code

### 6. Verify Certificate
- Visit `/verify` page (public access)
- Enter certificate ID or scan QR code
- View complete certificate details
- Check authenticity and verification count

## 📁 Project Structure

```
certx/
├── server/                 # Backend application
│   ├── config/            # Database & Cloudinary config
│   ├── controllers/       # Business logic
│   ├── models/            # MongoDB schemas
│   ├── routes/            # API endpoints
│   ├── middleware/        # Auth & validation
│   ├── utils/             # Helper functions
│   └── server.js          # Entry point
│
├── client/                # Frontend application
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── context/       # State management
│   │   ├── services/      # API calls
│   │   └── App.jsx        # Main component
│   └── package.json
│
└── README.md
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Certificates
- `POST /api/certificates/issue` - Create/upload certificate
- `GET /api/certificates` - Get user's certificates
- `GET /api/certificates/:id` - Get single certificate
- `DELETE /api/certificates/:id` - Delete certificate

### Verification (Public)
- `POST /api/verify/by-id` - Verify by certificate ID
- `POST /api/verify/by-qr` - Verify by QR code

## 🐛 Troubleshooting

### MongoDB Connection Error
```bash
# For local MongoDB:
mongod --dbpath /path/to/data/db

# For MongoDB Atlas:
# - Check network access settings
# - Verify connection string
# - Check database user credentials
```

### Cloudinary Upload Error
- Verify cloud name, API key, and API secret
- Check Cloudinary dashboard for quota limits
- Ensure images are under 10MB

### Email Not Sending
- Use Gmail App Password, not regular password
- Enable 2-Step Verification in Google Account
- Generate App Password from security settings
- Check spam folder

### Port Already in Use
```⚠️ Common Issues

**Port in use:** Change `PORT=5001` in server/.env  
**MongoDB error:** Check connection string and network access  
**Cloudinary error:** Verify credentials from dashboard  
**Email not sending:** Use Gmail App Password (Google Account → Security → 2-Step → App Passwords)
Built with ❤️ for secure certificate management

---

## 🚀 Quick Start Commands

**Backend:**
```bash
cd server && npm install && npm run dev
```

**Frontend:**
```bash
cd client && npm install && npm run dev
```

**Environment Setup:**
1. Create MongoDB database (local or MongoDB Atlas)
2. Get Cloudinary credentials from dashboard
3. Setup Gmail app password
4. Update .env files in both server and client
5. Start both servers

Visit `http://localhost:5173` and start managing certificates! 🎓
