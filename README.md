# TrackFlow — Task & Issue Tracker (MERN Stack)

TrackFlow is a full-stack task and issue tracking web application built with **MongoDB, Express.js, React.js, and Node.js**. It helps individuals and small engineering teams organize features, bugs, improvements, and chores with live status tracking, priority management, search, and filtering.

---

## Problem Statement

Managing day-to-day engineering tasks across plain text notes or spreadsheets quickly becomes messy—priorities get buried, bugs mix with feature work, and there is no quick overview of what is pending versus completed. TrackFlow solves this by providing a focused, single-workspace tracker backed by persistent MongoDB storage and clear input validation.

---

## Features & Functionality

- **Full CRUD Task Management**: Create, view, edit, update status, and delete tasks with confirmation prompts.
- **Live Summary Dashboard**: Displays real-time counts for Total Tasks, To Do, In Progress, Completed, and Open High-Priority tasks.
- **Search & Multi-Filter Bar**: Filter tasks by Status (`todo`, `in-progress`, `done`), Priority (`low`, `medium`, `high`), Category (`feature`, `bug`, `improvement`, `chore`), and keyword search across title and description.
- **Input Validation & Error Handling**: Both client-side form checks and server-side validation middleware (`400 Bad Request` with detailed messages), plus centralized handling for malformed JSON, invalid MongoDB `ObjectId`s, and `404` routes.
- **API & Database Health Indicator**: Header status badge reflects live connectivity via `GET /api/health`.
- **Atlas DNS Resilience**: Automatic fallback to public DNS resolvers (`8.8.8.8`, `1.1.1.1`) if a local Windows/ISP DNS server refuses `mongodb+srv://` SRV lookups.

---

## Technologies Used

- **Frontend**: React 18, Vite, CSS3 (responsive grid layout)
- **Backend**: Node.js (v22 LTS), Express.js 4, CORS, dotenv
- **Database**: MongoDB Atlas, Mongoose ODM
- **Testing**: Node.js built-in test runner (`node:test` & `node:assert/strict`)
- **AI Development Tool**: Code0 VS Code Extension (`frigga.code0`)

---

## Application Architecture

```text
trackflow-mern/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MongoDB connection + SRV DNS fallback
│   │   ├── controllers/
│   │   │   └── taskController.js     # CRUD + search/filter/stats logic
│   │   ├── middleware/
│   │   │   ├── errorHandler.js       # ApiError, 404 handler, centralized JSON errors
│   │   │   └── validateTask.js       # Request payload validation middleware
│   │   ├── models/
│   │   │   └── Task.js               # Mongoose schema, enums, and indexes
│   │   ├── routes/
│   │   │   └── taskRoutes.js         # /api/tasks REST routes
│   │   ├── app.js                    # Express app configuration (testable)
│   │   ├── seed.js                   # Optional sample task seeder
│   │   └── server.js                 # Entry point that connects DB & listens
│   ├── tests/
│   │   └── taskApi.test.js           # Automated API & validation tests
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── tasksApi.js           # Fetch client + ApiClientError parser
    │   ├── components/
    │   │   ├── FilterBar.jsx         # Search + Status/Priority/Category filters
    │   │   ├── StatsBar.jsx          # Summary metric cards
    │   │   ├── TaskForm.jsx          # Create / Edit task form with validation
    │   │   └── TaskList.jsx          # Task cards with status switcher & actions
    │   ├── styles/
    │   │   └── app.css               # Responsive dashboard styles
    │   ├── App.jsx                   # Top-level state and API orchestration
    │   └── main.jsx
    ├── vite.config.js                # Proxies /api to backend port 5000
    └── .env.example
```

### Request Flow
1. **React UI** calls `tasksApi.js` (`/api/tasks`), proxied by Vite to Express (`localhost:5000`).
2. **Express Router** (`taskRoutes.js`) passes write requests through `validateTaskPayload`.
3. **Controller** (`taskController.js`) queries or updates MongoDB via the `Task` Mongoose model.
4. **Error Middleware** (`errorHandler.js`) catches any `ApiError`, `ValidationError`, or `CastError` and returns consistent JSON responses.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service and MongoDB connection status |
| `GET` | `/api/tasks` | List tasks (supports `?status=&priority=&category=&search=`) + global stats |
| `GET` | `/api/tasks/:id` | Fetch a single task by ID |
| `POST` | `/api/tasks` | Create a new task |
| `PUT` / `PATCH` | `/api/tasks/:id` | Update an existing task |
| `DELETE` | `/api/tasks/:id` | Delete a task by ID |

---

## Setup & Installation

### Prerequisites
- Node.js (v20+ / v22 LTS recommended)
- A MongoDB Atlas cluster (or local MongoDB instance)

### 1. Clone the repository
```bash
git clone https://github.com/Bhoomi2708/trackflow-mern.git
cd trackflow-mern
```

### 2. Configure and install Backend
```bash
cd backend
npm install
```
Copy `backend/.env.example` to `backend/.env` and set your MongoDB URI:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/trackflow?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

*(Optional)* Seed sample tasks into MongoDB:
```bash
npm run seed
```

### 3. Configure and install Frontend
Open a second terminal:
```bash
cd frontend
npm install
```

---

## Running the Application & Tests

1. **Start Backend API** (from `backend/`):
   ```bash
   npm run dev
   ```
   Server runs on `http://localhost:5000`.

2. **Start Frontend UI** (from `frontend/`):
   ```bash
   npm run dev
   ```
   App opens at `http://localhost:5173`.

3. **Run Backend Automated Tests** (from `backend/`):
   ```bash
   npm test
   ```
   Tests verify health check, 404 handling, validation rules, task creation, stats/filtering, empty patch rejection, and delete-missing-task behavior.

---

## AI Development Experience (Code0 VS Code Extension)

During development in VS Code, the **Code0 (`frigga.code0`)** extension was used to accelerate understanding, implementation, debugging, and verification:

1. **Application Architecture & Request Flow Understanding**
   - *How Code0 helped*: Used Code0 to inspect how `app.js`, `taskRoutes.js`, `validateTask.js`, `taskController.js`, and `errorHandler.js` connect together in an Express MVC layout.
   - *Independently verified*: Traced the middleware order manually and confirmed invalid routes hit `notFoundHandler` before `errorHandler` and return structured JSON.
   - *Outcome*: Clean separation between Express configuration (`app.js`) and server startup (`server.js`), making the API easy to test without port conflicts.

2. **Input Validation & Centralized Error Handling**
   - *How Code0 helped*: Assisted in reviewing edge cases for `validateTaskPayload` and Mongoose `CastError`/`ValidationError` normalization in `errorHandler.js`.
   - *Independently verified*: Sent malformed JSON, 2-character titles, invalid enums, and invalid ObjectIds via automated tests and verified `400` responses with descriptive `errors` arrays.
   - *Outcome*: Consistent API error structure consumed directly by `TaskForm.jsx`.

3. **Debugging MongoDB Atlas SRV DNS Lookup Failure (`querySrv ECONNREFUSED`)**
   - *How Code0 helped*: Diagnosed why `mongodb+srv://` connections failed on local Windows DNS (`querySrv ECONNREFUSED`) and reviewed adding a targeted fallback in `backend/src/config/db.js`.
   - *Independently verified*: Connected to the live MongoDB Atlas cluster (`readyState: 1`) and executed full Create → Read → Update → Delete requests against Atlas.
   - *Outcome*: Reliable database startup across networks where local DNS blocks SRV queries.

4. **Frontend Component Structure & API Test Coverage**
   - *How Code0 helped*: Reviewed `TaskForm.jsx` / `TaskList.jsx` state flow and verified API test cases in `backend/tests/taskApi.test.js`.
   - *Independently verified*: Ran `npm test` (8/8 tests passing) and `npm run build` (`vite build` succeeding with zero errors), plus manual browser testing of create, filter, status update, edit, and delete workflows.
   - *Outcome*: Functional, responsive React UI connected end-to-end with MongoDB Atlas.

---

## Known Limitations

- **Single Workspace / No Authentication**: Tasks are stored in a shared database collection without user login or multi-tenant isolation.
- **Automated Tests Use Mocked Model Calls**: The `npm test` suite mocks `Task` static methods so tests run fast and offline; live MongoDB Atlas persistence was verified separately via end-to-end API requests.
- **No Pagination Yet**: `GET /api/tasks` returns all matching tasks sorted by newest first, which works well for small-to-medium boards but would need cursor/page pagination at high scale.

---

## Screenshots

### Dashboard Overview & Live MongoDB Connection
![TrackFlow Dashboard](docs/screenshots/dashboard.jpg)

### Task Creation & Active Task List
![TrackFlow Task List](docs/screenshots/task-list.jpg)
