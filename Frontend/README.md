# SFSD Portal — Student Fee Sponsorship & Donor Matching System

A role-based web application that connects financially needy Kenyan university students with donors, managed by an administrator. All data is entered by real users. There is no sample or demo data.

## Roles

| Role          | What they do                                                                                      |
|---------------|---------------------------------------------------------------------------------------------------|
| Administrator | Approves new accounts, reviews applications, approves student-donor matches, views payments and analytics |
| Student       | Registers, completes a profile, applies for fee support, tracks applications and disbursements   |
| Donor         | Registers, sees the students matched to them, views giving history and impact                    |

New students and donors register themselves. Their account stays inactive until an administrator approves it.

## How it works

1. A student or donor registers and waits for approval.
2. The administrator approves the account from the dashboard.
3. The student completes their profile and submits an application.
4. The administrator reviews and approves the application.
5. The Matching Engine suggests a donor for each approved, unfunded application, and the administrator approves the match.
6. Payments are recorded and shown in the Payments, Dashboard and Analytics pages.

## Technology

| Layer     | Technology                                              |
|-----------|---------------------------------------------------------|
| Frontend  | React, Vite, Recharts, lucide-react (hosted on Vercel)  |
| Backend   | Node.js, Express, JWT authentication (hosted on Render) |
| Database  | MySQL-compatible (TiDB Cloud)                           |

## Project structure

```
SFSD/
├── Frontend/
│   └── src/
│       ├── App.jsx                  Role-based page registry
│       ├── context/AppContext.jsx   Login, logout, theme, navigation
│       ├── services/api.js          All calls to the backend
│       ├── utils/                   format.js, getFirstName.js
│       ├── components/              Sidebar, Topbar, shared UI
│       └── pages/
│           ├── admin/               Dashboard, Students, Donors, Applications, Matching, Analytics
│           ├── student/             Dashboard, Apply, My Applications
│           ├── donor/               Dashboard, Student Matches, Impact
│           └── shared/              Payments, Profile
└── backend/
    └── src/
        ├── app.js                   Express app and routes
        ├── config/                  Database connection and seeder
        ├── controllers/             Business logic
        ├── routes/                  API endpoints
        └── middleware/              Authentication and validation
```

## Running locally

**Backend**

```bash
cd backend
npm install
npm start
```

Runs on http://localhost:5000. Create a `.env` file in `backend` with your database connection, `JWT_SECRET`, `JWT_EXPIRES_IN` and `FRONTEND_URL`.

**Frontend**

```bash
cd Frontend
npm install
npm start
```

Runs on http://localhost:5173. Create a `.env` file in `Frontend` containing:

```
VITE_API_URL=http://localhost:5000/api
```

To use the live backend instead, set `VITE_API_URL` to the Render backend address followed by `/api`.

## First run and the administrator account

On the first start with an empty database, the backend creates:

- One administrator account (`admin@sfsd.co.ke`). Its password comes from the `SEED_ADMIN_PASSWORD` environment variable. **Set this to a strong password before going live.**
- The fee categories (tuition, accommodation, meals, books, medical, technology).

It does not create any students, donors, applications or payments. Sample data is only created if `SEED_DEMO_DATA` is explicitly set to `true`, which should never be done on a live system.

## Deployment

- Push to the `main` branch on GitHub.
- Render redeploys the backend and Vercel redeploys the frontend automatically.
- The Render free plan sleeps when idle, so the first request after a pause can take up to a minute.