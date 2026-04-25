# 📚 LectureNotes Hub

A modern, full-stack web application for students to create, share, and rate lecture summaries.

## ✨ Features

- **Authentication** — Secure JWT-based signup & login with a premium split-layout UI
- **Dashboard** — Stats overview, Top Rated notes section, search & filter by course/date/rating
- **Create Summaries** — Rich text area, course name, date picker, auto-publish
- **Summary Detail** — Clean reading view, interactive 5-star rating (one per user), "Mark as Helpful" button
- **Profile Page** — Gradient header, your summaries list with edit/delete, activity feed
- **Fully Responsive** — Works on all screen sizes

## 🗂️ Project Structure

```
PROJECTFBEC/
├── backend/                # Node.js + Express API
│   └── src/
│       ├── index.ts        # Express server, in-memory store, all routes
│       ├── middleware/
│       │   └── auth.ts     # JWT authentication middleware
│       ├── models/         # TypeScript interfaces (User, Summary, Rating)
│       └── routes/         # Auth & Summary route files
│
└── frontend/               # React + Vite + Vanilla CSS
    └── src/
        ├── App.tsx          # Router with all routes
        ├── main.tsx         # Entry point
        ├── index.css        # Premium design system
        ├── context/
        │   └── AuthContext.tsx  # Global auth state
        ├── components/
        │   └── Navbar.tsx
        └── pages/
            ├── Login.tsx
            ├── Signup.tsx
            ├── Dashboard.tsx
            ├── CreateSummary.tsx
            ├── EditSummary.tsx
            ├── SummaryDetail.tsx
            └── Profile.tsx
```

## 🚀 Getting Started

### 1. Start the Backend
```bash
cd backend
npx tsx src/index.ts
```
> Starts instantly on `http://localhost:5000` — no MongoDB installation needed!

### 2. Start the Frontend
```bash
cd frontend
npm run dev
```
> Opens at `http://localhost:5173`

### 3. Open the App
Navigate to **http://localhost:5173** in your browser and sign up for a new account.

## 🛠️ Tech Stack

| Layer     | Technology                          |
|-----------|--------------------------------------|
| Frontend  | React 18, TypeScript, Vite, Vanilla CSS |
| Backend   | Node.js, Express, TypeScript         |
| Database  | In-memory store (zero-setup!)        |
| Auth      | JWT + bcrypt                         |
| Icons     | react-icons                          |
| Font      | Inter (Google Fonts)                 |

## 📡 API Endpoints

| Method | Endpoint                    | Auth | Description          |
|--------|-----------------------------|------|----------------------|
| POST   | `/api/auth/register`        | No   | Create account       |
| POST   | `/api/auth/login`           | No   | Login                |
| GET    | `/api/summaries`            | No   | List all summaries   |
| POST   | `/api/summaries`            | Yes  | Create summary       |
| GET    | `/api/summaries/:id`        | No   | Get single summary   |
| PUT    | `/api/summaries/:id`        | Yes  | Edit summary         |
| DELETE | `/api/summaries/:id`        | Yes  | Delete summary       |
| POST   | `/api/summaries/:id/rate`   | Yes  | Rate summary (1-5)   |
| GET    | `/api/users/profile`        | Yes  | Get profile & stats  |
| GET    | `/api/courses`              | No   | List all courses     |
