# EXPERIMENT 06

## Title
Connecting Frontend and Backend in a Full-Stack Application

## Aim
To connect the SmartRoom React frontend to an authenticated Express API backed by MongoDB and manage room and expense data through REST requests.

## Algorithm
1. Configure the MongoDB connection, JWT secret, and allowed frontend origin.
2. Start the Express API and connect it to MongoDB.
3. Register or authenticate a user and receive a JWT.
4. Store the token for client requests and attach it as a bearer token in the authorization header.
5. Request the user's rooms and select a room to retrieve its details, expenses, and balances.
6. Submit room or expense changes through the corresponding API endpoints.
7. Validate authorization and room membership on the server before reading or changing private records.
8. Display responses and request errors in the React interface.

## Software Required
Node.js, npm, MongoDB, Express.js, Mongoose, React, Vite, Axios, JWT, bcryptjs, and a web browser.

## Program
The Express application and API mounting are implemented in `server/server.js`; authentication, room, and expense logic is organized in `server/controllers/`, `server/routes/`, and `server/middleware/`. The React client uses `client/src/services/api.js` for requests and `client/src/App.jsx` for the user interface.

The client adds the saved token to each API request:

```js
const token = sessionStorage.getItem('smartroom_token')
if (token) config.headers.Authorization = `Bearer ${token}`
```

The API service retrieves a room's expenses using:

```js
export async function getRoomExpenses(roomId) {
  const { data } = await api.get(`/expenses/room/${roomId}`)
  return data.expenses
}
```

The backend provides authentication, room, and expense routes under `/api`. Room and expense operations require an authenticated user and enforce membership checks. Expense records support equal and unequal shares.

## Output
With MongoDB and the API configured, the frontend displays authenticated room and expense data returned by the backend. Room and expense operations update persisted records; unauthorized requests are rejected. The project includes automated server and client tests, but no test execution result or screenshot is reported here.

## Result
The React frontend and Express/MongoDB backend were connected through authenticated REST endpoints for account, room, and expense operations.

## Date of Submission
20/12/2026
