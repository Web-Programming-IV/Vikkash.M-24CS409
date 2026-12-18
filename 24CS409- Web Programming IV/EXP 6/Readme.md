# SmartRoom – Roommate Expense Splitter (EXP 6)

Experiment 6 connects the SmartRoom React interface to an Express API backed by MongoDB. The client preserves the EXP 5 visual design and validation. User, room, and expense data are loaded from authenticated API requests; there is no hardcoded dashboard data.

## Requirements

- Node.js 20.19+ (Vite 8 requirement) and npm
- MongoDB connection string (local MongoDB or MongoDB Atlas)

## Configure and run

Open two terminals from the `EXP 6` directory.

### Backend

```powershell
cd server
Copy-Item .env.example .env
```

Edit `server/.env` and set `MONGO_URI` and a private random `JWT_SECRET` of at least 32 characters. Keep `.env` out of source control.

```powershell
npm install
npm run dev
```

The API listens on `http://localhost:5000`. Configure `CLIENT_ORIGIN` if the frontend is served from a different origin; multiple allowed origins may be comma-separated. The defaults allow both `localhost:5173` and `127.0.0.1:5173`.

### Frontend

```powershell
cd client
Copy-Item .env.example .env
npm install
npm run dev
```

By default the client calls `http://localhost:5000/api`. Set `VITE_API_URL` in `client/.env` when using a different API URL. Open the Vite URL printed in the terminal (normally `http://localhost:5173`).

## API endpoints

All private routes require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Register a user and return a JWT |
| POST | `/api/auth/login` | Authenticate and return a JWT |
| GET | `/api/auth/profile` | Fetch the authenticated profile |
| POST | `/api/rooms` | Create a room; optional `members` contains existing account emails |
| GET | `/api/rooms` | List rooms for the authenticated user |
| GET | `/api/rooms/:roomId` | Fetch an authorized room and its members |
| POST | `/api/rooms/:roomId/members` | Add existing SmartRoom accounts by email |
| POST | `/api/expenses` | Add an expense and calculate member shares |
| GET | `/api/expenses/room/:roomId` | Fetch a room's expenses |
| GET | `/api/expenses/room/:roomId/balances` | Fetch room totals and member net balances |
| PUT | `/api/expenses/:expenseId` | Update an authorized room expense |
| DELETE | `/api/expenses/:expenseId` | Delete an authorized room expense |
| GET | `/api/health` | Check API availability |

Expense payloads use `amount` in rupees, a `roomId`, `paidBy` user ID, and `splitType` (`equal` or `unequal`). Unequal splits include a `shares` list of `{ "memberId": "<user id>", "amount": 12.34 }` entries. The API validates that every room member appears once and that shares sum to the expense, using paise precision.

Room members must have registered SmartRoom accounts before they can be added. Signup creates the user's first room. Room data is private to its members; expense reads and mutations verify membership on the server.

## Tests and production build

```powershell
cd server
npm test
```

```powershell
cd client
npm test
npm run build
```

The split and form-validation tests do not require MongoDB. Full authentication and persistence require a reachable MongoDB instance and configured environment.