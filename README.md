# Placement Tracker (MERN)

A full-stack web app to track internship and job applications: company, role, status, deadline and notes, with a live dashboard of counts per stage.

Built for the Frigga Cloud Labs Software Developer Intern assessment.

**Problem it solves:** during placement season, applications, online assessments, interviews and deadlines get scattered across emails and chats. Placement Tracker keeps everything in one place so nothing is missed.

## Features

- Register and login with JWT authentication (passwords hashed with bcrypt)
- Create, view, edit and delete applications (each user only sees their own data)
- Statuses: Applied, OA, Interview, Offer, Rejected (quick status change from the list)
- Filter by status and search by company name
- Dashboard with counts per status (MongoDB aggregation)
- Overdue deadline highlighting
- Server-side validation (express-validator and Mongoose schema) and client-side validation
- Central error handling with proper status codes (400, 401, 404, 409, 500) and clear messages in the UI
- Automated API tests with Jest and Supertest

## Tech Stack

| Layer | Technology |
|---|---|
| Database | MongoDB with Mongoose |
| Backend | Node.js, Express.js |
| Frontend | React (Vite), React Router |
| Auth | JWT, bcryptjs |
| Validation | express-validator |
| Testing | Jest, Supertest, mongodb-memory-server |

## Architecture

```
placement-tracker/
├── server/
│   ├── src/
│   │   ├── config/        # database connection
│   │   ├── models/        # User, Application (Mongoose schemas)
│   │   ├── controllers/   # business logic
│   │   ├── routes/        # routes and validation rules
│   │   ├── middleware/    # JWT auth, validation, error handler
│   │   ├── app.js         # Express app (also used by tests)
│   │   └── server.js      # entry point
│   └── tests/api.test.js
└── client/
    └── src/
        ├── api/           # fetch wrapper
        ├── context/       # AuthContext
        ├── pages/         # AuthPage, Dashboard
        └── components/    # ApplicationForm, StatCards
```

**Request flow:** React UI -> `/api/*` (Vite proxy in development) -> Express route -> validation middleware -> controller -> Mongoose -> MongoDB. Errors are passed to a central error handler that returns a consistent JSON response.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in, returns JWT |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/applications?status=&search=` | List applications (filter and search) |
| GET | `/api/applications/stats` | Counts per status |
| POST | `/api/applications` | Create an application |
| GET | `/api/applications/:id` | Get one application |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |

All `/api/applications` routes require the header `Authorization: Bearer <token>`.

## Setup and Installation

**Prerequisites:** Node.js 18+, npm, and MongoDB (local installation or a MongoDB Atlas connection string).

```bash
git clone https://github.com/krish028kumar/placement-tracker.git
cd placement-tracker
```

### Backend

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env`:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/placement_tracker
JWT_SECRET=use_a_long_random_string
CLIENT_URL=http://localhost:5173
```

### Frontend

```bash
cd client
npm install
```

## Running the Application

Start the backend (terminal 1):

```bash
cd server
npm run dev
```

The API runs on `http://localhost:5000`.

Start the frontend (terminal 2):

```bash
cd client
npm run dev
```

Open `http://localhost:5173`, create an account and start adding applications.

## Running Tests

```bash
cd server
npm test
```

The tests use an in-memory MongoDB (it downloads a MongoDB binary on first run). They cover registration, duplicate email, login failure, route protection, validation errors, create/read/update/delete, filtering and search, stats, invalid ids and not-found handling.

## AI Development Experience (Code0)

I used the Code0 extension in VS Code to understand code, add a test and review code. I checked everything myself before keeping it.

### 1. Understanding the login check (auth middleware)
- **What I asked:** Explain `auth.js` and what happens if the token is missing or wrong.
- **How it helped:** It explained the steps in simple words: ___
- **What I checked myself:** I read the code and ___ (tried the API without a token / with a wrong token).
- **Result:** I understood how the token check works. (I changed nothing / I changed ___)

### 2. Adding one more test
- **What I asked:** Write one more test for the applications API.
- **How it helped:** It wrote a test for ___
- **What I checked myself:** I ran `npm test`. (All tests passed / One test failed because ___ and I fixed it.)
- **Result:** The test is added in `server/tests/api.test.js`.

### 3. Reviewing the controller code
- **What I asked:** Review `applicationController.js` and suggest one small improvement.
- **How it helped:** It suggested ___
- **What I checked myself:** I read the suggestion, ___ (applied it / did not apply it because ___), and ran `npm test` again.
- **Result:** (The code works the same / The code is a bit cleaner because ___)

## Known Limitations

- No password reset or email verification
- JWT is stored in localStorage (httpOnly cookies would be more secure for production)
- No pagination on the applications list
- Tests cover the API only, not the React UI
- No rate limiting on authentication routes

## Author

Krish Kumar, [GitHub](https://github.com/krish028kumar), [LinkedIn](https://www.linkedin.com/in/krish-kumar-a536b0326)
