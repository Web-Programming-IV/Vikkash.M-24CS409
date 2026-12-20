# EXPERIMENT 01

## Title
Introduction to MERN Stack

## Aim
To demonstrate how a React client communicates with an Express and Node.js API to create and display user records stored in MongoDB.

## Algorithm
1. Load the server configuration and connect to MongoDB.
2. Start the Express server with JSON request parsing and CORS enabled.
3. Define a Mongoose user model with name and email fields.
4. When the React page loads, request the user list from `GET /users` and display the returned records.
5. When a user submits the form, send the name and email to `POST /users`.
6. Validate that both values are present, save the record in MongoDB, and return the created user.
7. Update the displayed list and show loading, empty, success, or request-error messages as applicable.

## Software Required
Node.js, npm, MongoDB, Express.js, Mongoose, React, Vite, Axios, and a web browser.

## Program
The backend implementation is in `server/server.js` and `server/models/User.js`. The React form and user list are implemented in `client/src/App.jsx`; `client/src/main.jsx` mounts the application.

The backend creates a user after checking the required fields:

```js
const user = await User.create({ name, email });
res.status(201).json(user);
```

The client loads existing records and prepends a newly created record to its React state:

```js
const response = await axios.post(API_URL, { name, email });
setUsers((currentUsers) => [response.data, ...currentUsers]);
```

The API reads records from MongoDB in descending creation-date order. The client uses `http://localhost:5000/users`.

## Output
The browser displays a user-entry form and the records returned by the API. Submitting a name and email adds the saved user to the visible list. Loading, empty-list, and request-message states are shown where applicable. No execution screenshot is included in this README.

## Result
A basic MERN application was implemented in which React communicates with an Express API and Mongoose stores and retrieves user records in MongoDB.

## Date of Submission
20/12/2026
