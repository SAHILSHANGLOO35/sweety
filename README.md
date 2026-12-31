# Sweety – Blood Glucose Tracker

Sweety is a simple blood glucose tracking application that helps users record their glucose readings and keep track of their daily and monthly stats.

Users can create an account, log in, manage their readings, and view reports to understand their glucose trends.

## Features

- User signup and login with JWT authentication.
- Add, view, edit, and delete glucose readings.
- Four reading slots per day:
  - Morning
  - After breakfast
  - After lunch
  - After dinner
- Input validation for glucose values and reading dates.
- Prevents duplicate readings for the same slot and date.
- Daily, monthly, and previous-month reports.
- Highest, lowest, average, and total reading statistics.
- Glucose trend chart.

## Tech Stack

**Frontend**

- React
- TypeScript
- Vite
- Tailwind CSS
- Axios
- React Router

**Backend**

- Node.js
- Express
- TypeScript
- Prisma
- PostgreSQL
- Zod
- JWT
- bcrypt

**Database**

- Supabase PostgreSQL

## Project Structure

```text
sweety/
├── frontend/
│   └── src/
├── backend/
│   ├── prisma/
│   └── src/
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- Bun
- Git
- A PostgreSQL database (Supabase works too)

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd sweety
```

### 2. Install dependencies

Install the frontend dependencies:

```bash
cd frontend
bun install
```

Install the backend dependencies:

```bash
cd ../backend
bun install
```

## Database Setup

Sweety uses PostgreSQL for storing user accounts and glucose readings.

You can create a PostgreSQL database locally or use a Supabase project.

1. Create a PostgreSQL database.
2. Get your database connection string.
3. Add it to the backend environment variables.

Create a `.env` file inside the `backend` directory:

```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_secret_key"
```

Make sure the connection string points to your database.

### Run database migrations

From the `backend` directory, run:

```bash
bunx prisma migrate dev
```

Generate the Prisma client if required:

```bash
bunx prisma generate
```

### Seed the database

To insert demo data into the database:

```bash
bun run seed
```

The seed script creates a demo account and sample glucose readings.

**Demo credentials:**

```text
Email: demo@sweety.app
Password: SweetyDemo123!
```

## Running the Application

You'll need two terminal windows: one for the backend and another for the frontend.

### 1. Start the backend

From the `backend` directory:

```bash
bun run dev
```

The backend runs at:

```text
http://localhost:8000
```

API base URL:

```text
http://localhost:8000/api/v1
```

### 2. Start the frontend

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

From the `frontend` directory:

```bash
bun run dev
```

Open the URL displayed in your terminal, usually:

```text
http://localhost:5173
```

## Running Tests

Automated test commands depend on the test scripts configured in each package.

If a test script is available in the respective `package.json`, run:

```bash
bun run test
```

For manual verification, you can test the following:

- Sign up and log in.
- Access the dashboard after authentication.
- Add a glucose reading.
- Edit and delete an existing reading.
- Try submitting invalid glucose values.
- Try adding duplicate readings for the same slot and date.
- Try adding more than four readings on a single day.
- Try selecting a future date.
- Verify daily, monthly, and previous-month reports.

## Environment Variables

| Variable       | Location | Description                    |
| -------------- | -------- | ------------------------------ |
| `DATABASE_URL` | Backend  | PostgreSQL connection string   |
| `JWT_SECRET`   | Backend  | Secret used to sign JWT tokens |
| `VITE_API_URL` | Frontend | Backend API base URL           |

Never commit your actual `.env` files or database credentials to GitHub.

## License

This project was built as part of a full-stack development assignment.
