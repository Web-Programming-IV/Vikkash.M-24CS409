# Experiment 8 – Integration of MongoDB with React for Data Display

**Project:** SmartRoom – Roommate Expense Splitter  
**Aim:** Integrate MongoDB with a React frontend through Node.js, Express, and Mongoose, then display authenticated room, member, expense, and balance records dynamically.

## Introduction

SmartRoom helps roommates manage shared expenses across multiple rooms. This experiment extends the same project with a focused read dashboard: it retrieves real MongoDB documents, shows room details and members, summarizes expense and payment data, and supports searching, filtering, sorting, retrying, and room switching. It does not seed fake records or replace database data with browser storage.

The models and expense-share fields are compatible with Experiments 6–7. In particular, balances use SmartRoom's existing formula: each unpaid non-payer share reduces that member's balance and increases the payer's balance. Paid shares do not change balances.

## Software requirements

- Node.js 20.19+ or 22.12+ (required by the Vite version used here)
- npm
- MongoDB Community Server or a MongoDB Atlas cluster
- A modern browser

## Technologies used

MongoDB, Mongoose, Node.js, Express, React, Vite, Axios, JWT, bcryptjs, JavaScript (ES modules/CommonJS), CSS, and REST.

## Folder structure

```text
EXP 8/
├── .gitignore
├── Readme.md
├── Integration of MongoDB with React for Data Display.docx
├── client/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── main.jsx
│       ├── index.css
│       ├── components/
│       ├── hooks/useRoomData.js
│       ├── services/api.js
│       └── utils/
└── server/
    ├── .env.example
    ├── package.json
    ├── package-lock.json
    ├── server.js
    ├── config/db.js
    ├── controllers/
    ├── middleware/authMiddleware.js
    ├── models/
    ├── routes/
    ├── tests/
    └── utils/
```

## MongoDB connection

The backend loads `server/.env` with dotenv. `MONGO_URI` is required; the server does not start if it is missing or MongoDB cannot be reached. Mongoose connects once at startup, and room/expense requests query the database using the authenticated user's ID and selected room ID. User password hashes are excluded from normal reads. The sample environment file contains no credentials.

The `User`, `Room`, and `Expense` schemas match the SmartRoom project. Expense shares include member, amount, paid, and paidAt fields used by the Experiment 7 payment workflow. Mongoose reuses already-registered model names when the Experiment 8 server is embedded in an existing process.

## Backend implementation

- `config/db.js` validates and opens the MongoDB connection.
- `middleware/authMiddleware.js` verifies Bearer JWTs and places the validated user ID on the request.
- `controllers/roomController.js` queries rooms the user belongs to and returns safe member information and organizer/member role.
- `controllers/expenseController.js` verifies room membership before querying expenses or balances.
- `utils/expenseSplit.js` uses the project's unsettled-share net-balance calculation in cents.
- `server.js` configures CORS, JSON parsing, API routes, and structured error responses.
- Authentication includes login, registration, and the required safe profile endpoint so the dashboard can be run independently. Passwords are hashed and never returned.

Online presence is intentionally not fabricated: presence is transient Socket.IO state in Experiment 7, not a persisted field in these MongoDB models. No second Socket.IO server is added.

## Frontend implementation

React functional components and Hooks display the selected room, room creation date and ID, members and roles, total spend, unpaid amount, paid shares, member balances, and expense rows. Axios adds the JWT from `sessionStorage` to API requests. This storage is only for the authentication token; all room, member, expense, and balance data is fetched from MongoDB through the API.

The dashboard provides room switching, description/category search, category and payment-status filters, date/amount sorting, loading/error/empty states, and a retry/refresh button. Expense rows expand to show member-level paid/unpaid shares. Existing SmartRoom add/edit/delete flows can signal a completed mutation to this data display by dispatching:

```js
window.dispatchEvent(new Event('smartroom:data-changed'))
```

This re-fetches the selected room and its expenses and balances without coupling the display experiment to a duplicate expense-writing implementation.

## REST API endpoints

All endpoints are prefixed with `/api`.

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Create a SmartRoom account and return a JWT |
| POST | `/auth/login` | Public | Authenticate an existing account and return a JWT |
| GET | `/auth/profile` | Bearer JWT | Return the safe current-user profile |
| GET | `/rooms` | Bearer JWT | Return rooms the user belongs to |
| GET | `/rooms/:roomId` | Bearer JWT + room membership | Return room details and safe member records |
| GET | `/expenses/room/:roomId` | Bearer JWT + room membership | Return actual expense documents, payer, and populated shares |
| GET | `/expenses/room/:roomId/balances` | Bearer JWT + room membership | Return SmartRoom balances, total, unpaid total, and count |
| GET | `/health` | Public | Check that the API process is responding |

Unauthorized access to a non-member's room returns `404 Room not found` so the API does not disclose whether a private room exists. Invalid MongoDB IDs return a validation response.

## Data flow

1. The user signs in or registers and receives a signed JWT.
2. React calls `/api/auth/profile` to validate the session.
3. Axios sends the JWT as `Authorization: Bearer <token>`.
4. Express verifies the JWT and restricts room listing to the current user.
5. Before room-specific reads, Express checks `Room.findOne({ _id: roomId, members: userId })`.
6. Mongoose retrieves and populates room members, expenses, payer, and shares.
7. Express returns structured JSON without password hashes.
8. React renders the response and recomputes display summaries using the SmartRoom balance formula.

**Architecture:** React → Axios → Express REST API → JWT/authorization → Mongoose → MongoDB → JSON → React components.

## Installation and environment setup

1. Start MongoDB locally or create an Atlas database user and allow the development machine to connect.
2. In `server`, copy `.env.example` to `.env`. Set:

   ```dotenv
   MONGO_URI=mongodb://127.0.0.1:27017/smartroom
   JWT_SECRET=replace-with-a-random-secret-at-least-32-characters-long
   PORT=5000
   CLIENT_URL=http://localhost:5173
   ```

   For Atlas, use the connection string provided by MongoDB and encode reserved characters in credentials. Keep `.env` private.
3. In `client`, copy `.env.example` to `.env`:

   ```dotenv
   VITE_API_URL=http://localhost:5000/api
   ```

4. Install and start the API:

   ```powershell
   cd "server"
   npm install
   npm run dev
   ```

5. Open a second terminal and start React:

   ```powershell
   cd "client"
   npm install
   npm run dev
   ```

6. Visit `http://localhost:5173`. Sign in with an existing SmartRoom account or register. To see the existing project data, use the same MongoDB database and JWT secret as that SmartRoom deployment.

## Execution commands

| Directory | Command | Description |
|---|---|---|
| `server` | `npm run dev` | Start Express with Node watch mode |
| `server` | `npm start` | Start Express in normal mode |
| `server` | `npm test` | Run backend API-auth and balance tests |
| `client` | `npm run dev` | Start Vite development server |
| `client` | `npm run build` | Create the production frontend build |
| `client` | `npm test` | Run expense calculation tests |

## Testing procedure

1. Configure a reachable MongoDB URI, start the backend, and confirm `GET http://localhost:5000/api/health` returns `{"status":"ok"}`.
2. Start the frontend and register or sign in with a real SmartRoom account.
3. Verify that only rooms joined by the authenticated user appear in the room selector.
4. Select rooms with different data and confirm the room ID, member list, expenses, and summaries change.
5. Search using part of an expense description or category; test category/status filters and each sort option.
6. Expand a row and compare share amounts/payment statuses with the source record.
7. Use the Refresh button, or dispatch `smartroom:data-changed` after a successful existing add/edit/delete operation.
8. Stop MongoDB or the API to check the friendly error and Retry behavior; restore it and retry.
9. Run `npm test` in both `server` and `client`, and run `npm run build` in `client`.
10. Request a room endpoint without a JWT and confirm HTTP 401. Sign in as an account not in another room and confirm it cannot retrieve that room's records (HTTP 404).

Automated tests cover private room/expense route authentication and the server/client balance calculations and share-status summaries. Database-backed integration checks require a configured MongoDB instance and are performed using the test procedure above.

## Expected output

After authentication, a responsive SmartRoom dashboard displays rooms from MongoDB, the selected room's name/ID/creation date/member count, expense summary cards, searchable and sortable expense records, paid/unpaid share details, and each member's net balance. If there are no rooms or expenses, an informative empty state is shown; API/database failures show an error with Retry.

## Result

MongoDB records are retrieved through authenticated Express/Mongoose REST endpoints and displayed dynamically in React. Room access is checked on the server, expense calculations remain consistent with SmartRoom, and filtering, sorting, refresh, loading, empty, and error states are provided.

## Conclusion

This experiment demonstrates secure database-backed React data display using the MERN stack. It continues the SmartRoom project and keeps room, expense, member, and payment data in MongoDB rather than introducing unrelated or hardcoded application data.