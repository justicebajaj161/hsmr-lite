# HRMS Lite

A lightweight Human Resource Management System for managing employees and tracking attendance.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios, CSS Modules |
| Backend | FastAPI, Motor (async MongoDB driver) |
| Database | MongoDB Atlas |
| Infrastructure | Docker, docker-compose, nginx |

## Running Locally

**Prerequisites:** Docker and docker-compose installed.

```bash
git clone <repo-url>
cd hrms-lite
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Environment Variables

Create `backend/.env`:

```
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?appName=<app>
DATABASE_NAME=hrms
```

## Deployment

### Backend (Render)

1. Create a new **Web Service** on [Render](https://render.com) pointing to the `backend/` directory.
2. Set the following environment variables in Render → Environment:
   - `MONGO_URI` — your MongoDB Atlas connection string
   - `DATABASE_NAME` — `hrms`
3. Start command: `uvicorn app.main:app --host 0.0.0.0 --port 8000`

> ⚠️ **IMPORTANT — RENDER FREE TIER COLD START:** SINCE THE BACKEND IS HOSTED ON RENDER'S FREE TIER, THE SERVER SPINS DOWN AFTER A PERIOD OF INACTIVITY. THE FIRST REQUEST AFTER INACTIVITY CAN TAKE **50 SECONDS OR MORE** TO RESPOND. THIS IS EXPECTED BEHAVIOUR — PLEASE WAIT FOR THE SERVER TO WAKE UP. SUBSEQUENT REQUESTS WILL BE FAST ONCE THE SERVER IS AWAKE.

### Frontend (Netlify)

1. Create a new site on [Netlify](https://netlify.com) pointing to the `frontend/` directory.
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Set the following environment variable in Netlify → Site Settings → Environment Variables:
   - `VITE_API_URL` — your Render backend URL (e.g. `https://your-app.onrender.com`)

> The `frontend/netlify.toml` already contains the SPA redirect rule so React Router routes work correctly.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/employees` | List all employees |
| POST | `/api/employees` | Add a new employee |
| DELETE | `/api/employees/{employee_id}` | Delete employee and attendance |
| GET | `/api/attendance` | List attendance (optional `?date=YYYY-MM-DD`) |
| GET | `/api/attendance/{employee_id}` | Employee attendance history |
| POST | `/api/attendance` | Mark attendance |
| GET | `/api/dashboard` | Summary statistics |

## Features

- Employee management (add, view, delete)
- Attendance tracking with Present / Absent status
- Date filter and employee filter on attendance records
- Dashboard with today's summary and top attendees
- Full server-side validation and error handling
- Duplicate detection (employee ID, email, attendance per day)

## Assumptions

- Single admin user, no authentication required
- Attendance can only be marked once per employee per day
- Deleting an employee also removes their attendance history
