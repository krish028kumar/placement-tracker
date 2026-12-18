# Placement Tracker (MERN)

A full-stack app to track internship and job applications: company, role, status, deadline and notes, with a live dashboard of counts per stage. Built for the Frigga Cloud Labs Software Developer Intern assessment.

**Problem it solves:** during placement season, applications, online assessments, interviews and deadlines get scattered across emails and chats. This keeps them in one place.

## Features
- Register / login with JWT authentication (passwords hashed with bcrypt)
- Create, view, edit, delete applications (each user sees only their own data)
- Statuses: Applied, OA, Interview, Offer, Rejected (quick change from the list)
- Filter by status and search by company name
- Dashboard counts per status (MongoDB aggregation)
- Overdue deadline highlighting
- Server-side validation (express-validator + Mongoose schema) and client-side validation
- Central error handling (400 / 401 / 404 / 409 / 500) with clear messages in the UI
- API tests with Jest + Supertest

## Tech stack
MongoDB, Express.js, React (Vite), Node.js, Mongoose, JWT, bcryptjs, express-validator, Jest, Supertest

## Architecture
```
placement-tracker/
├── server/
│   ├── src/
│   │   ├── config/        # DB connection
│   │   ├── models/        # User, Application (Mongoose)
│   │   ├── controllers/   # business logic
│   │   ├── routes/        # route + validation rules
│   │   ├── middleware/    # auth (JWT), validate, error handler
│   │   ├── app.js         # express app (used by tests)
│   │   └── server.js      # entry point
│   └── tests/api.test.js
└── client/
    └── src/
        ├── api/           # fetch wrapper
        ├── context/       # AuthContext
        ├── pages/         # AuthPage, Dashboard
        └── components/    # ApplicationForm, StatCards
```
Flow: React -> `/api/*` (Vite proxy in dev) -> Express routes -> validation -> controller -> Mongoose -> MongoDB.

## API
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Login, returns JWT |
| GET | /api/auth/me | Current user |
| GET | /api/applications?status=&search= | List (filter/search) |
| GET | /api/applications/stats | Counts per status |
| POST | /api/applications | Create |
| GET/PUT/DELETE | /api/applications/:id | Read / update / delete |

## Setup and run
Prerequisites: Node 18+, MongoDB running locally (or a MongoDB Atlas URI).

```bash
git clone <your-repo-url>
cd placement-tracker

# Backend
cd server
npm install
cp .env.example .env      # then edit JWT_SECRET (and MONGO_URI if using Atlas)
npm run dev               # http://localhost:5000

# Frontend (new terminal)
cd client
npm install
npm run dev               # http://localhost:5173
```

## Tests
```bash
cd server
npm test
```
Uses an in-memory MongoDB (mongodb-memory-server; downloads a MongoDB binary on first run). Covers registration, duplicate email, login failure, auth protection, validation errors, CRUD, filter/search, stats, invalid id and not found.

## Screenshots
_Add screenshots here (login, dashboard, add/edit form)._

## AI development experience (Code0)
_Fill this in with what you really did. For each task: the prompt, what Code0 produced, what you changed or verified yourself, and the outcome._

1. **Task:** _e.g. Generated the Express route/controller skeleton for applications._ 
   - Prompt: 
   - What Code0 produced: 
   - What I verified / changed: 
   - Outcome: 
2. **Task:** _e.g. Debugged a CORS / JWT issue._ 
   - Prompt: 
   - What Code0 produced: 
   - What I verified / changed: 
   - Outcome: 
3. **Task:** _e.g. Wrote Supertest API tests._ 
   - Prompt: 
   - What Code0 produced: 
   - What I verified / changed: 
   - Outcome: 

## Known limitations
- No password reset or email verification
- JWT stored in localStorage (fine for a demo; httpOnly cookies would be safer)
- No pagination on the applications list
- Tests cover the API only, not the React UI
