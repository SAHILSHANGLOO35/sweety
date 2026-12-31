# Sweety – Blood Glucose Tracker

Sweety is a full-stack app for recording blood glucose readings and viewing daily and monthly statistics.

## Features

- JWT-based signup and login
- Add, view, edit, and delete glucose readings
- Four daily slots: morning, after breakfast, after lunch, and after dinner
- Validation for glucose values and dates
- Daily, monthly, and previous-month reports
- Highest, lowest, average, and total statistics

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Axios, React Router
- **Backend:** Node.js, Express, TypeScript, Prisma, Zod, JWT, bcrypt
- **Database:** PostgreSQL/Supabase

## Setup

### Prerequisites

- Node.js
- Bun
- PostgreSQL or Supabase

### Backend

```bash
cd backend
bun install
```

Create `backend/.env`:

```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_secret_key"
```

```bash
bunx prisma migrate dev
bun run seed
bun run dev
```

Backend: `http://localhost:8000`  
API: `http://localhost:8000/api/v1`

### Frontend

```bash
cd frontend
bun install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

```bash
bun run dev
```

Frontend: `http://localhost:5173`

### Demo Account

```text
Email: demo@sweety.app
Password: SweetyDemo123!
```

## Notes

The following UI improvements would make the app feel more polished with more development time:

- Design and add a tasteful landing page.
- Add dark mode and custom themes.
- Improve mobile responsiveness.
- Add elegant dialogs, toasts, and loading states.
- Improve accessibility and keyboard navigation.
- Improve the authentication by using OAuth via Supabase
