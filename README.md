# FlowBoard — Task Management Kanban App

A full-stack Kanban task management system built for small agency teams. Supports user authentication, task creation, priority labels, assignees, due dates, and drag-and-drop across columns.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + TypeScript + Vite |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |
| Styling | Tailwind CSS + CSS Variables |
| Drag & Drop | @dnd-kit/core |
| Deployment | Vercel (frontend) + Railway (backend) |

---

## Project Structure

```
flowboard/
├── frontend/                   # React + Vite app
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.tsx
│   │   │   ├── Column.tsx
│   │   │   ├── TaskCard.tsx
│   │   │   ├── TaskModal.tsx
│   │   │   ├── PriorityBadge.tsx
│   │   │   └── Avatar.tsx
│   │   ├── context/
│   │   │   ├── AuthContext.tsx
│   │   │   └── TaskContext.tsx
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   └── BoardPage.tsx
│   │   └── utils/
│   │       ├── api.ts          # All API calls
│   │       └── auth.ts         # Token helpers
│   ├── .env                    # VITE_API_URL
│   └── package.json
│
└── flowboard-backend/          # Node.js + Express API
    ├── src/
    │   ├── config/db.js        # MongoDB connection
    │   ├── controllers/
    │   │   ├── authController.js
    │   │   └── taskController.js
    │   ├── middleware/
    │   │   ├── auth.js         # JWT protect middleware
    │   │   └── errorHandler.js # Validation + global errors
    │   ├── models/
    │   │   ├── User.js
    │   │   └── Task.js
    │   ├── routes/
    │   │   ├── auth.js
    │   │   └── tasks.js
    │   └── server.js
    ├── docs/
    │   ├── FlowBoard_API.postman_collection.json
    │   └── TECHNICAL_SUMMARY.md
    ├── .env                    # Backend environment variables
    ├── .env.example
    └── package.json
```

---

## Local Development Setup

### Prerequisites

Make sure you have these installed:
- [Node.js](https://nodejs.org) v18 or higher
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally
- [MongoDB Compass](https://www.mongodb.com/products/compass) (optional, for visual DB management)

---

### 1. Database Setup (MongoDB)

**Option A — Local MongoDB (development):**

1. Start MongoDB service on your machine
2. Open MongoDB Compass
3. Connect to `mongodb://localhost:27017`
4. Click "+" → Create Database
   - Database Name: `flowboard`
   - Collection Name: `users`
5. Inside `flowboard` database, create another collection: `tasks`

MongoDB will automatically populate these collections when the app runs.

**Option B — MongoDB Atlas (cloud, recommended for deployment):**

1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas) and create a free account
2. Create a free M0 cluster
3. Under Database Access → Add a database user with username + password
4. Under Network Access → Add IP Address → `0.0.0.0/0` (allow all)
5. Click Connect → Drivers → copy the connection string
6. Replace `<password>` in the string with your actual password

---

### 2. Backend Setup

```bash
cd flowboard-backend
npm install
```

Create a `.env` file in the `flowboard-backend/` folder:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/flowboard
JWT_SECRET=flowboard_super_secret_key_change_this_in_production
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

> For MongoDB Atlas, replace MONGODB_URI with your Atlas connection string.

Start the backend server:

```bash
# Development (auto-restarts on changes)
npm run dev

# Production
npm start
```

You should see:
```
✅ MongoDB connected: localhost
🚀 FlowBoard API running on port 5000
```

---

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend/` folder:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`

---

### 4. Running Both Together

Open two terminals:

```bash
# Terminal 1 — Backend
cd flowboard-backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

Then open `http://localhost:5173` in your browser.

---

## API Reference

Base URL (local): `http://localhost:5000`

### Authentication

| Method | Endpoint | Auth | Body | Response |
|--------|----------|------|------|----------|
| POST | `/api/auth/register` | No | `{ name, email, password }` | `{ message }` |
| POST | `/api/auth/login` | No | `{ email, password }` | `{ token, user }` |

**Login response shape:**
```json
{
  "token": "eyJhbGci...",
  "user": {
    "id": "6a003a45...",
    "name": "Test User",
    "email": "test@flowboard.com"
  }
}
```

### Tasks (all require Authorization: Bearer token header)

| Method | Endpoint | Body | Response |
|--------|----------|------|----------|
| GET | `/api/tasks` | — | `Task[]` |
| POST | `/api/tasks` | Task fields | `Task` |
| PUT | `/api/tasks/:id` | Partial Task | `Task` |
| DELETE | `/api/tasks/:id` | — | `204 No Content` |

**Task object shape:**
```json
{
  "id": "6a003a45...",
  "title": "Design landing page",
  "description": "Revamp the hero section",
  "assignee": "Alice Johnson",
  "dueDate": "2026-05-20",
  "priority": "high",
  "status": "todo",
  "createdAt": "2026-05-10T07:56:53.492Z"
}
```

**Field constraints:**
- `priority`: "low" | "medium" | "high"
- `status`: "todo" | "inprogress" | "done"
- `title`: required, max 150 characters
- `password`: min 6 characters

### Health Check

| Method | Endpoint | Response |
|--------|----------|----------|
| GET | `/api/health` | `{ status: "ok", timestamp }` |

---

## Environment Variables

### Backend (flowboard-backend/.env)

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/flowboard` |
| `JWT_SECRET` | Secret key for signing JWTs | Any long random string |
| `JWT_EXPIRES_IN` | Token expiry duration | `7d` |
| `CLIENT_ORIGIN` | Frontend URL for CORS | `http://localhost:5173` |

### Frontend (frontend/.env)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000` |

---

## Deployment

### Backend → Railway

1. Push `flowboard-backend/` to a GitHub repository
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Select your repository
4. Go to Variables tab and add:
   ```
   MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/flowboard
   JWT_SECRET=your_production_secret_here
   JWT_EXPIRES_IN=7d
   CLIENT_ORIGIN=https://your-app.vercel.app
   NODE_ENV=production
   ```
5. Railway auto-detects Node.js and runs `npm start`
6. Copy the generated Railway URL (e.g. `https://flowboard-backend.up.railway.app`)

### Frontend → Vercel

1. Push your frontend folder to a GitHub repository
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Framework preset: Vite
4. Under Environment Variables add:
   ```
   VITE_API_URL=https://flowboard-backend.up.railway.app
   ```
5. Click Deploy
6. Copy the Vercel URL and update `CLIENT_ORIGIN` in Railway to match

---

## Test Credentials

After registering through the app or Postman, use those credentials to log in.

For demo/evaluation purposes:
- **Email:** `demo@flowboard.com`
- **Password:** `demo1234`

> Register this account first via the Register page or Postman before using it.

---

## Error Reference

| Status | Meaning |
|--------|---------|
| `400` | Missing or invalid field in request body |
| `401` | No token, expired token, or wrong password |
| `404` | Task or route not found |
| `409` | Email already registered |
| `500` | Internal server error |

---

## API Documentation

A full Postman collection is included at:
```
flowboard-backend/docs/FlowBoard_API.postman_collection.json
```

Import it into Postman: Import → select the file → all requests are pre-configured with environment variables.