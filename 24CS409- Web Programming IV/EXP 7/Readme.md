# EXPERIMENT 7 – Real-Time Web Application Using WebSockets

**Project:** SmartRoom – Roommate Expense Splitter  
**Stack:** MongoDB, Express.js, React, Node.js, Socket.IO, JWT

## 1. Aim

Extend SmartRoom with authenticated, room-scoped real-time updates for expenses, repayments, room membership, online presence, notifications, and an activity feed. Preserve the existing React dashboard and expense-splitting behavior.

## 2. Introduction

HTTP requests normally finish after a response, so clients need to poll or refresh to discover later changes. WebSockets provide a persistent, bidirectional connection between a browser and server. Socket.IO builds on this model with event-based messaging, acknowledgements, reconnection, and logical rooms.

SmartRoom continues to use REST APIs for durable reads and writes. Socket.IO broadcasts a notification only after the corresponding MongoDB write and activity record succeed. Clients use the event to refresh the affected room and do not write duplicate data from socket events.

## 3. Software requirements

- Node.js 20.19+ and npm
- MongoDB (local or MongoDB Atlas)
- Two browser windows and two registered SmartRoom accounts for the live test

## 4. Technologies used

- React Hooks, Vite, JSX, CSS
- Express.js, Node.js, Mongoose, MongoDB
- Socket.IO server and `socket.io-client`
- JWT authentication and `bcryptjs` password hashing
- Axios for REST communication

## 5. Folder structure

```text
EXP 7/
├── .gitignore
├── Readme.md
├── Real-Time Web Application using WebSockets.docx
├── client/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── index.html
│   └── src/
│       ├── App.jsx, App.css, index.css, main.jsx
│       ├── components/
│       │   ├── AuthScreen.jsx, Sidebar.jsx, ExpenseForm.jsx
│       │   ├── ExpenseTable.jsx, RoomMembers.jsx
│       │   ├── ActivityFeed.jsx, Notification.jsx, OnlineStatus.jsx
│       ├── context/SocketContext.jsx
│       ├── hooks/useSocket.js
│       ├── services/api.js, socket.js
│       └── utils/expenseSplit.js, validation.js
└── server/
    ├── .env.example
    ├── package.json, package-lock.json, server.js
    ├── config/db.js
    ├── controllers/authController.js, expenseController.js, roomController.js
    ├── middleware/authMiddleware.js
    ├── models/User.js, Room.js, Expense.js, Activity.js
    ├── routes/authRoutes.js, expenseRoutes.js, roomRoutes.js
    ├── sockets/socketAuth.js, socketHandler.js
    ├── tests/
    └── utils/AppError.js, asyncHandler.js, expenseSplit.js, roomEvents.js
```

## 6. Environment configuration

### Backend

From `EXP 7/server`, copy `.env.example` to `.env` and set:

```dotenv
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_private_random_secret_at_least_32_characters
PORT=5000
CLIENT_URL=http://localhost:5173
```

Use a private secret, never commit `.env`, and set `CLIENT_URL` to the exact frontend origin. Multiple allowed origins can be comma-separated.

### Frontend

From `EXP 7/client`, copy `.env.example` to `.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

No database credentials or private secrets belong in either frontend configuration or Git.

## 7. Installation and running

Use two terminals from `EXP 7`.

**Terminal 1 — backend**

```powershell
cd server
Copy-Item .env.example .env
# Configure MONGO_URI and JWT_SECRET in .env
npm install
npm run dev
```

The API and Socket.IO server use `http://localhost:5000`.

**Terminal 2 — frontend**

```powershell
cd client
Copy-Item .env.example .env
npm install
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`). Signup and login use the existing SmartRoom account flow. Users added to a room must already have registered accounts.

## 8. Real-time event flow

1. The client sends its JWT in the Socket.IO handshake `auth.token`.
2. The server verifies the JWT and confirms that the user exists.
3. The client emits `room:join`; the server checks MongoDB membership before joining `room:<roomId>`.
4. Authenticated sockets also join their private `user:<userId>` channel for room invitations.
5. REST controllers save the expense, payment, room change, and activity record first.
6. The server emits events to the relevant room. Other clients refresh only that room’s REST data.

Client request events:

- `room:join` — join an authorized room; returns an acknowledgement.
- `room:leave` — leave a previously joined room.

Server events:

- `expense:created`, `expense:updated`, `expense:deleted`
- `payment:updated`
- `room:members-updated`, `member:joined`, `room:invitation`
- `room:online`, `user:connected`, `user:disconnected`, `user:presence`
- `activity:new`

Multiple tabs for the same account count as one online member. Presence becomes offline only after the last socket for that user leaves the room. Event handlers are removed when React hooks unmount or the socket disconnects.

Equal shares are calculated in paise, distributing remainder paise deterministically. Custom shares must include every room member and sum to the expense. Balances include only unpaid shares: once a member marks their own outstanding share as paid, both sides of that debt are removed from the current balance. Repeated payment requests are idempotent.

## 9. REST API

Private endpoints require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Register and receive a JWT |
| POST | `/api/auth/login` | Login and receive a JWT |
| GET | `/api/auth/profile` | Get current profile |
| POST / GET | `/api/rooms` | Create / list the current user’s rooms |
| GET | `/api/rooms/:roomId` | Get an authorized room and members |
| GET | `/api/rooms/:roomId/activities` | Get latest room activities |
| POST | `/api/rooms/:roomId/members` | Add existing users by email |
| POST | `/api/expenses` | Create an equal or custom-split expense |
| GET | `/api/expenses/room/:roomId` | List room expenses and share payment status |
| GET | `/api/expenses/room/:roomId/balances` | Get room total and net member balances |
| PUT | `/api/expenses/:expenseId` | Update an authorized expense |
| PATCH | `/api/expenses/:expenseId/payment` | Mark the authenticated member’s share paid |
| DELETE | `/api/expenses/:expenseId` | Delete an authorized expense |

Socket authorization is checked independently of REST authorization. A user cannot subscribe to another room by guessing its ID. Socket messages carry identifiers and refresh hints rather than creating duplicate client-side expense records.

## 10. Testing

Run backend tests, including JWT handshake, authorization, room isolation, duplicate-tab presence, room leave, and paise-accurate balance tests:

```powershell
cd server
npm test
npm audit
```

Run client validation/balance tests and production build:

```powershell
cd client
npm test
npm run build
npm audit
```

### Manual two-user live test

1. Configure MongoDB and run the backend and Vite frontend.
2. In Browser A, register a user and create a room.
3. In Browser B, register a second user. In Browser A, add Browser B’s registered email to the room. Browser B receives a room invitation; select the new room.
4. Keep both users in that room. Verify each member’s Online/Offline indicator updates when Browser B connects and disconnects.
5. In Browser A, add an expense, for example ₹4,000 groceries paid by the first of four members. Confirm it appears in Browser B without refreshing and the unpaid members each owe ₹1,000.
6. In Browser B, mark their own share paid. Confirm Browser A immediately sees the payment status, activity notification, and updated balances.
7. Edit and delete an expense and confirm the second browser’s table and balance update. Switch rooms and confirm events/data stay room-scoped.
8. Try a room ID the account does not belong to using `room:join`; the server must reject it.

MongoDB-dependent interactions require a reachable database and configured secrets. Unit/socket authorization tests use isolated fixtures and do not replace the two-browser persistence test.

## 11. Expected result

SmartRoom remains the visible application. Room members see expense edits, deletions, repayments, invitations, activities, and online presence update live without refreshing; REST and MongoDB remain the source of truth.

## 12. Conclusion

Socket.IO adds secure room-scoped communication to the existing SmartRoom MERN application. JWT-authenticated sockets, membership checks, persisted activity records, deterministic share calculations, and explicit listener cleanup keep the live experience synchronized without replacing the existing REST workflow.