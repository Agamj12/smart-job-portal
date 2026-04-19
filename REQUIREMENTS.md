# Smart Job Portal — Project Requirements & Status

## Tech Stack
| Layer      | Technology                          |
|------------|--------------------------------------|
| Frontend   | React 19 + Vite 5 + Tailwind CSS 3  |
| Backend    | Node.js + Express 5                 |
| Database   | MongoDB Atlas (via Mongoose 8)       |
| Auth       | JWT (jsonwebtoken)                   |
| Realtime   | Socket.io 4                          |
| File Upload| Multer 1.4.5-lts                     |
| PDF Parse  | pdf-parse 2.x                        |
| Password   | bcrypt 6.x                           |

---

## Backend Dependencies (backend/package.json)
| Package            | Version    | Purpose                         |
|--------------------|------------|---------------------------------|
| express            | ^5.2.1     | HTTP server & routing           |
| mongoose           | ^8.23.0    | MongoDB ORM                     |
| jsonwebtoken       | ^9.0.3     | JWT authentication               |
| bcrypt             | ^6.0.0     | Password hashing                |
| cors               | ^2.8.6     | Cross-origin requests           |
| dotenv             | ^17.4.2    | Environment variable loading    |
| socket.io          | ^4.8.3     | Realtime notifications          |
| multer             | 1.4.5-lts  | PDF file upload handling        |
| pdf-parse          | ^2.4.5     | Extract text from PDF for AI    |
| nodemon (dev)      | ^3.1.14    | Auto-restart on file changes    |

## Frontend Dependencies (frontend/package.json)
| Package              | Version   | Purpose                         |
|----------------------|-----------|---------------------------------|
| react                | ^19.2.4   | UI library                      |
| react-dom            | ^19.2.4   | DOM renderer                    |
| react-router-dom     | ^7.14.1   | Client-side routing             |
| axios                | ^1.15.0   | HTTP API calls                  |
| socket.io-client     | ^4.8.3    | Realtime notifications          |
| lucide-react         | ^1.8.0    | Icons                           |
| framer-motion        | ^12.38.0  | Animations                      |
| tailwindcss (dev)    | ^3.4.17   | Utility CSS                     |
| vite (dev)           | ^5.4.0    | Dev server & bundler            |
| @vitejs/plugin-react | ^4.3.0    | React + HMR support             |

---

## Environment Variables (backend/.env)
```
PORT=5001
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.cdfwm83.mongodb.net/smart-job-portal?retryWrites=true&w=majority
JWT_SECRET=supersecretkey_smart_job_portal_2026
```

---

## API Endpoints
### Auth — /api/auth
| Method | Endpoint        | Access  | Description              |
|--------|-----------------|---------|--------------------------|
| POST   | /register       | Public  | Register Seeker/Recruiter|
| POST   | /login          | Public  | Login & get JWT token    |
| GET    | /me             | Private | Get logged-in user info  |
| PUT    | /profile        | Private | Update skills/experience |

### Jobs — /api/jobs
| Method | Endpoint  | Access                  | Description           |
|--------|-----------|-------------------------|-----------------------|
| GET    | /         | Public                  | List all jobs + search|
| POST   | /         | Recruiter / Admin       | Create new job        |
| GET    | /:id      | Public                  | Get single job        |
| PUT    | /:id      | Recruiter / Admin       | Update job            |
| DELETE | /:id      | Recruiter / Admin       | Delete job            |

### Applications — /api/applications
| Method | Endpoint              | Access               | Description                   |
|--------|-----------------------|----------------------|-------------------------------|
| POST   | /apply                | Seeker               | Apply for a job               |
| GET    | /my-applications      | Seeker               | View my applications          |
| GET    | /job/:jobId           | Recruiter / Admin    | View applicants for a job     |
| PUT    | /:id/status           | Recruiter / Admin    | Update application status     |

### Resume Analyzer — /api/resume-analyze
| Method | Endpoint  | Access  | Description                         |
|--------|-----------|---------|-------------------------------------|
| POST   | /analyze  | Seeker  | Upload PDF + get ATS score & skills |

---

## User Roles
| Role      | Permissions                                              |
|-----------|----------------------------------------------------------|
| seeker    | Browse jobs, apply, upload resume, view own applications |
| recruiter | Post/edit/delete jobs, view applicants, update status    |
| admin     | All recruiter permissions + view all jobs & users        |

---

## Known Bugs Fixed
| Bug                                    | Fix Applied                                      |
|----------------------------------------|--------------------------------------------------|
| multer not installed properly          | Reinstalled multer@1.4.5-lts                    |
| job.remove() crashed (Mongoose 8.x)   | Replaced with Job.deleteOne()                   |
| companyName missing from login/register response | Added to authController responses      |
| Deprecated useNewUrlParser warnings   | Removed deprecated options from mongoose.connect |
| tailwindcss v4 PostCSS plugin error   | Downgraded to tailwindcss@3.4.17                |

---

## How to Run
### Backend
```bash
cd backend
npm install
npm run dev
# Runs on http://localhost:5001
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5174 (or 5175 if taken)
```

### Prerequisites
1. Node.js v20 or higher
2. MongoDB Atlas account with IP Whitelist set to 0.0.0.0/0
3. Valid MONGO_URI in backend/.env

---

## File Structure
```
resume/
├── backend/
│   ├── controllers/
│   │   ├── authController.js       # Register, Login, Profile
│   │   ├── jobController.js        # CRUD for jobs
│   │   ├── applicationController.js # Apply, status updates
│   │   └── resumeController.js     # PDF parse + ATS scoring
│   ├── middleware/
│   │   └── authMiddleware.js       # JWT protect + role authorize
│   ├── models/
│   │   ├── User.js                 # User schema (seeker/recruiter/admin)
│   │   ├── Job.js                  # Job listing schema
│   │   └── Application.js          # Application link schema
│   ├── routes/
│   │   ├── authRoute.js
│   │   ├── jobRoute.js
│   │   ├── applicationRoute.js
│   │   └── resumeRoute.js
│   ├── uploads/                    # PDF files stored here
│   ├── server.js                   # Express + Socket.io entry point
│   └── .env                        # Secret config (do not commit!)
└── frontend/
    └── src/
        ├── pages/
        │   ├── HomePage.jsx         # Job listings + search
        │   ├── Login.jsx            # Login form
        │   ├── Register.jsx         # Sign up (seeker/recruiter)
        │   ├── Dashboard.jsx        # Role-based dashboard
        │   └── JobDetails.jsx       # Job detail + apply + resume upload
        ├── components/
        │   ├── Navbar.jsx           # Navigation + dark mode
        │   └── NotificationProvider.jsx # Socket.io realtime alerts
        ├── context/
        │   └── authContext.jsx      # Global user state
        └── services/
            └── api.js              # Axios instance (base URL: 5001)
```
