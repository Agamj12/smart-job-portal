# 🚀 Smart Job Portal — Full Stack MERN App

A complete Job Portal web application with an integrated **AI Resume Analyzer** built using the MERN stack.

![Tech Stack](https://img.shields.io/badge/Stack-MERN-blue) ![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

- 🔐 **JWT Authentication** — Secure login with role-based access (Seeker / Recruiter / Admin)
- 📋 **Job Listings** — Recruiters can post, edit, and delete job listings
- 📄 **AI Resume Analyzer** — Upload a PDF resume, get an ATS score & skill gap analysis
- 🔔 **Real-time Notifications** — Socket.io powered live alerts for application status changes
- 📱 **Responsive Design** — Works perfectly on mobile and desktop
- 🌙 **Dark Mode** — Full dark/light theme toggle

---

## 🛠️ Tech Stack

| Layer      | Technology                          |
|------------|--------------------------------------|
| Frontend   | React 19 + Vite 5 + Tailwind CSS 3  |
| Backend    | Node.js + Express 5                 |
| Database   | MongoDB Atlas (Mongoose 8)           |
| Auth       | JWT (jsonwebtoken)                   |
| Realtime   | Socket.io 4                          |
| File Upload| Multer                               |
| PDF Parser | pdf-parse                            |

---

## 🚦 Getting Started

### Prerequisites
- Node.js v20+
- MongoDB Atlas account (free tier works)

### 1. Clone the repo
```bash
git clone https://github.com/Agamj12/smart-job-portal.git
cd smart-job-portal
```

### 2. Setup Backend
```bash
cd backend
npm install
```

Create a `.env` file inside `backend/`:
```env
PORT=5001
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/smart-job-portal?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key
```

```bash
npm run dev   # Starts on http://localhost:5001
```

### 3. Setup Frontend
```bash
cd frontend
npm install
npm run dev   # Starts on http://localhost:5174
```

---

## 📁 Project Structure

```
smart-job-portal/
├── backend/
│   ├── controllers/        # Business logic
│   ├── middleware/          # JWT auth + role guard
│   ├── models/             # Mongoose schemas (User, Job, Application)
│   ├── routes/             # API route definitions
│   └── server.js           # Express + Socket.io entry point
└── frontend/
    └── src/
        ├── components/     # Navbar, NotificationProvider
        ├── context/        # AuthContext (global user state)
        ├── pages/          # HomePage, Login, Register, Dashboard, JobDetails
        └── services/       # Axios API client
```

---

## 🔌 API Endpoints

| Method | Endpoint                    | Access         | Description              |
|--------|-----------------------------|----------------|--------------------------|
| POST   | /api/auth/register          | Public         | Register new user        |
| POST   | /api/auth/login             | Public         | Login & get token        |
| GET    | /api/jobs                   | Public         | List all jobs            |
| POST   | /api/jobs                   | Recruiter      | Post new job             |
| POST   | /api/applications/apply     | Seeker         | Apply to a job           |
| GET    | /api/applications/my-applications | Seeker   | View my applications     |
| POST   | /api/resume-analyze/analyze | Seeker         | Analyze PDF resume + ATS |

---

## 👤 User Roles

| Role      | Capabilities                                              |
|-----------|-----------------------------------------------------------|
| Seeker    | Browse jobs, upload resume, get ATS score, apply          |
| Recruiter | Post/edit/delete jobs, view applicants by ATS rank        |
| Admin     | View all jobs and system analytics                        |

---

## 📸 Screenshots
> Coming soon

---

## 📄 License
MIT — feel free to use and modify for your own projects!
