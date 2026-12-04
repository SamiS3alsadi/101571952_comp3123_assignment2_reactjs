# COMP3123 Assignment 2 - Employee Manager (MERN)

**Student:** Sami Al-Sadi - 101571952
**Course:** COMP3123 Full Stack Development I, George Brown Polytechnic

A full-stack employee management app. Users sign up, log in, and manage **their own** employees
(list, add, view, update, delete, search, profile picture). It is the secured Assignment 1 REST API
plus a React frontend, all started with one Docker Compose command.

## Technology

| Part | Tools |
|---|---|
| Frontend | React 18 (Vite), react-router-dom, Axios, Bootstrap 5 |
| Backend | Node.js, Express 5, Mongoose, JWT, bcrypt, Helmet, express-rate-limit, express-validator, Multer, cors |
| Database | MongoDB 8 (database name `comp3123_assignment2`) |
| Deployment | Docker Compose: `mongo`, `mongo-express`, `backend`, `frontend` |

The frontend was created with **Vite** instead of create-react-app (faster, and CRA is no longer maintained).

## Architecture

```
Browser (React app, http://localhost:3000)
        |  Axios, JSON or multipart/form-data
        |  Authorization: Bearer <JWT>
        v
Backend API (Express, http://localhost:8081)
        |  Mongoose
        v
MongoDB (service "mongo", only reachable inside the Docker network)
```

- The browser only ever talks to the backend. The frontend has no MongoDB connection.
- The backend is the only service with the MongoDB address and the JWT secret.
- `mongo-express` (http://localhost:8082) is a web UI for looking at the database.

### Folder structure

```
docker-compose.yml        the four services
.env.example              values Docker Compose needs (copy to .env)
backend/
  server.js               starts the server after connecting to MongoDB
  app.js                  Express app: Helmet, CORS, logging, routes, error handler
  config/db.js            MongoDB connection
  models/                 User and Employee schemas
  routes/                 URL -> middleware -> controller
  controllers/            the logic for each endpoint
  middleware/             auth (JWT), upload (Multer), validate, rateLimit, requestLogger, errorHandler
  validators/             express-validator rules
  utils/                  logger, AppError
  uploads/                profile pictures (not committed)
  logs/                   app.log (not committed)
frontend/
  src/api/                Axios instance + one module per resource
  src/context/            AuthContext (session), NotifyContext (toasts)
  src/components/         NavBar, ProtectedRoute, EmployeeForm, Avatar, ...
  src/pages/              Login, Signup, EmployeeList, EmployeeAdd, EmployeeView, EmployeeEdit, NotFound
  src/hooks/              useEmployee
  src/utils/              validation, error messages, formatting
postman/                  Postman collection
```

## How to run (Docker)

Requirements: Docker Desktop.

```bash
git clone https://github.com/SamiS3alsadi/101571952_comp3123_assignment2_reactjs.git
cd 101571952_comp3123_assignment2_reactjs

cp .env.example .env
# open .env and set JWT_SECRET (openssl rand -hex 32) and MONGO_EXPRESS_PASSWORD

docker compose up --build
```

| What | Address |
|---|---|
| React app | http://localhost:3000 |
| API | http://localhost:8081 |
| Health check | http://localhost:8081/health |
| mongo-express | http://localhost:8082 (login from `.env`) |

Stop with `Ctrl+C`, then `docker compose down`. Add `-v` to also delete the database and pictures.

### Run without Docker (optional)

```bash
cd backend && cp .env.example .env    # set MONGODB_URI to your own MongoDB, and JWT_SECRET
npm install && npm run dev            # http://localhost:8081

cd frontend && cp .env.example .env
npm install && npm run dev            # http://localhost:3000
```

### Sample test accounts

Create them on the Sign up page (or with the Postman collection). They are not real people.

| Username | Email | Password |
|---|---|---|
| usera | usera@example.com | Password123 |
| userb | userb@example.com | Password123 |

### API tests

Import `postman/101571952_COMP3123_Assignment2.postman_collection.json` into Postman and run the
folders from top to bottom. For the upload requests choose a file in the `profile_picture` row.

## Environment variables

Root `.env` (read by Docker Compose):

| Variable | Used by | Meaning |
|---|---|---|
| `JWT_SECRET` | backend | Secret used to sign JWTs. Long random string. |
| `JWT_EXPIRES_IN` | backend | Token lifetime, default `1h` |
| `CORS_ORIGIN` | backend | The only browser origin allowed to call the API |
| `VITE_API_URL` | frontend (build time) | API address as seen from the browser. Public, not a secret. |
| `MONGO_EXPRESS_USER` / `MONGO_EXPRESS_PASSWORD` | mongo-express | Login for the database UI |

Set inside `docker-compose.yml` for the backend (no secrets): `PORT=8081`,
`MONGODB_URI=mongodb://mongo:27017/comp3123_assignment2`.
Optional backend variables: `LOG_DIR` (default `logs`), `UPLOAD_DIR` (default `uploads`).

## API endpoints

Base URL `http://localhost:8081`. Every `/api/v1/emp` route needs `Authorization: Bearer <jwt>`.

| Method | Path | Success | Purpose |
|---|---|---|---|
| GET | `/health` | 200 | Health check |
| POST | `/api/v1/user/signup` | 201 | Register (`username`, `email`, `password`) |
| POST | `/api/v1/user/login` | 200 | Login with `username` or `email` + `password`, returns `token` |
| GET | `/api/v1/emp/employees` | 200 | List my employees |
| POST | `/api/v1/emp/employees` | 201 | Create employee (JSON, or multipart with `profile_picture`) |
| GET | `/api/v1/emp/employees/search?department=&position=` | 200 | Search my employees |
| GET | `/api/v1/emp/employees/{eid}` | 200 | Get one of my employees |
| PUT | `/api/v1/emp/employees/{eid}` | 200 | Update employee (JSON, or multipart with `profile_picture`) |
| DELETE | `/api/v1/emp/employees?eid=xxx` | 204 | Delete employee (and its picture) |
| GET | `/uploads/<file>` | 200 | A stored profile picture |

Employee fields: `first_name`, `last_name`, `email`, `position`, `salary`, `date_of_joining`,
`department`, `profile_picture` (set by the server), `user` (owner, set by the server).

Responses always have the same shape:

```json
{ "success": true,  "employee": { } }
{ "success": false, "message": "Validation failed", "details": [{ "field": "email", "message": "..." }] }
```

Error codes used: 400 validation / bad file, 401 not logged in or bad token, 404 not found **or owned
by another user**, 409 user already exists, 429 too many requests, 500 server error.

### Search

`GET /api/v1/emp/employees/search?department=eng&position=dev`

- `department`, `position`, or both. With neither the answer is 400.
- Case-insensitive, partial match. No match returns `200` with an empty array.
- The filter always includes the logged-in user's id, so only their employees can be found.
- Text is validated (1-100 characters) and regex characters are escaped before the query.
- The route is defined before `/employees/:eid` so "search" is not read as an id.

### Profile picture upload

- `POST` and `PUT` accept `multipart/form-data` with the file in the field `profile_picture`.
- Allowed: JPEG, PNG, WebP, up to 2 MB. Anything else is rejected with 400.
- The server checks the mimetype **and** the first bytes of the file.
- The file is saved in `backend/uploads` with a random name (`crypto.randomUUID()`), so the original
  file name is never trusted and path traversal is not possible.
- MongoDB only stores the path (`/uploads/<name>.jpg`). The file is served with `express.static`.
- Replacing a picture deletes the old file. Deleting an employee deletes its picture.
- If validation fails, the uploaded file is removed again.
- In Docker the folder is a named volume (`uploads`), so pictures survive restarts.

## Authentication and authorization

1. **Signup** - the password is hashed with bcrypt (12 rounds) and never returned.
2. **Login** - the server checks the password and returns a JWT (HS256, 1 hour) containing the user id.
3. The React app stores the token in `localStorage` and the Axios request interceptor adds
   `Authorization: Bearer <token>` to every request.
4. The `auth` middleware verifies the token and puts the user id on `req.user`.
5. **Ownership** - every employee query includes `{ user: req.user.id }`. The owner comes only from the
   token, never from the request body. Another user's employee returns 404, so ids are not revealed.

`localStorage` trade-off: it is simple and survives a refresh, but JavaScript can read it, so an XSS bug
could steal the token. React escapes output by default and the token expires after one hour. An
httpOnly, Secure, SameSite cookie would be the stronger option.

## Security features

- **Password hashing** - bcrypt, hash excluded from queries (`select: false`).
- **JWT** - signed with `JWT_SECRET`, algorithm fixed to HS256, expires.
- **Helmet** - security headers. Cross-origin resource policy is `cross-origin` so the React app can show `/uploads` images.
- **Rate limiting** - login and signup: 10 requests per 15 minutes per IP. All API routes: 200 per 15 minutes. Over the limit the API answers `429` and the UI shows "Too many requests".
- **Validation** - express-validator on body, params and query. Unknown fields are rejected.
- **CORS** - only `CORS_ORIGIN` is allowed (no wildcard), methods GET/POST/PUT/DELETE, headers Content-Type and Authorization.
- **Upload restrictions** - type, size, random names, files are never executed.
- **Secrets** - only in `.env`, which is git-ignored. `.env.example` has placeholders.
- **Errors** - one central handler. No stack traces are sent to the client.

## Frontend

| Route | Page | Access |
|---|---|---|
| `/login` | Login | Public |
| `/signup` | Sign up | Public |
| `/employees` | Employee list + search | Logged in |
| `/employees/add` | Add employee | Logged in |
| `/employees/:id` | Employee details | Logged in |
| `/employees/:id/edit` | Update employee | Logged in |
| anything else | Not Found | Public |

- **Protected routes** - `ProtectedRoute` redirects to `/login` when there is no session.
  `PublicOnlyRoute` sends logged-in users from `/login` and `/signup` to `/employees`.
- **Session** - `AuthContext` keeps the user in React state and in `localStorage`, so a refresh keeps the login.
- **Axios** - `src/api/client.js` is one shared instance. Base URL comes from `VITE_API_URL`.
  Request interceptor adds the token. Response interceptor: on `401` it clears the session and the app goes to `/login`.
- **Forms** - controlled components with client-side validation that matches the backend rules.
  Buttons are disabled while a request is running. Backend errors are shown as friendly messages.
- **Search** - calls the backend search API (debounced 400 ms). The browser never filters the list. "Clear" resets it.
- **Pictures** - preview before saving, type/size check, placeholder with initials when there is no picture.
- **Logout** - clears token and user, redirects to `/login` with `replace`, so Back cannot reopen a protected page.

## Logging and health check

- Log file: `backend/logs/app.log` (JSON lines, also printed to the console; in Docker the folder is mounted to the host).
- Logged: server start, each request (method, path, status, duration, user id), login/signup results,
  validation failures, authorization failures, rate-limit hits, errors.
- Never logged: passwords, tokens, the Authorization header, request bodies, the JWT secret, the database URI.
- Health: `GET http://localhost:8081/health`

```json
{ "success": true, "status": "ok", "database": "connected", "uptime_seconds": 42 }
```

## Known limitations

- The JWT is kept in `localStorage` (see trade-off above). There is no refresh token; after 1 hour the user logs in again.
- Rate-limit counters are kept in memory, so they reset when the backend restarts.
- Pictures are stored on the server disk (a Docker volume), not in cloud storage.
- No pagination on the employee list.
- A picture can be replaced but not removed without deleting the employee.

## AI usage

Generative AI (Claude by Anthropic) was used as an assistant while building this project. Details are in
the AI Usage Declaration form submitted on D2L.
