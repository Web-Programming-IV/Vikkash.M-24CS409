# EXP 2: Building REST APIs with Express.js and MongoDB

## Project information

- **Project:** SmartRoom – Roommate Expense Splitter
- **Experiment:** 2
- **Technologies:** Node.js, Express.js, MongoDB, Mongoose, dotenv, CORS, and Nodemon

## Aim

To build REST endpoints with Express.js and connect them to MongoDB using Mongoose, including create, read, update, and delete operations for user records.

## Introduction

A REST API exposes application data through HTTP methods and resource URLs. This experiment extends the basic user-record backend from Experiment 1. It stores records in MongoDB and provides endpoints to create a user, list users, retrieve one user by ID, update a user, and delete a user. This experiment contains a backend only; it does not include a React client.

## Technologies used

- **Node.js and Express.js:** HTTP server and REST routes.
- **MongoDB and Mongoose:** Database connection, user schema, and CRUD queries.
- **dotenv:** Loads the MongoDB URI and port from server environment configuration.
- **CORS:** Allows requests from web clients.
- **Nodemon:** Restarts the backend during development.

## Project folder structure

```text
EXP 2/
├── Readme.md
├── Building REST APIs with Express.js , MongoDB.docx
└── server/
    ├── .env.example
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    ├── server.js
    └── models/
        └── User.js
```

## Implementation details

- `server/models/User.js` defines the persisted user fields `name` and `email`; Mongoose also supplies creation and update timestamps.
- `server/server.js` loads dotenv, enables CORS and JSON parsing, validates MongoDB ObjectIds, connects to MongoDB, and starts the Express server.
- The routes implemented in `server.js` are:

| Method | Route | Behavior |
|---|---|---|
| `GET` | `/users` | Returns users sorted by most recently created. |
| `POST` | `/users` | Creates a user from non-empty `name` and `email` fields. |
| `GET` | `/users/:id` | Validates the ID and returns one user or a not-found response. |
| `PUT` | `/users/:id` | Validates the ID and required fields, then updates the user. |
| `DELETE` | `/users/:id` | Validates the ID, deletes the user, and returns a confirmation. |

Invalid IDs return HTTP 400; missing records return HTTP 404. Database-operation failures are logged and return an HTTP 500 JSON message. The API does not implement authentication or email-format validation in this experiment.

Create and update requests use a JSON body such as:

```json
{
  "name": "Roommate Name",
  "email": "roommate@example.com"
}
```

## Installation and setup

Install the backend dependencies:

```powershell
Set-Location "24CS409- Web Programming IV\EXP 2\server"
npm install
```

Copy `server/.env.example` to `server/.env` and configure the connection string for your MongoDB instance:

```dotenv
MONGO_URI=<your MongoDB connection string>
PORT=5000
```

Do not commit a real connection string or credentials. Start MongoDB before starting the API.

## Execution instructions

Run the backend from `EXP 2/server`:

```powershell
npm run dev
```

The package also provides `npm start` for running `node server.js` without Nodemon. The API listens on the configured port (5000 by default). There is no frontend command for this experiment.

## Expected output

The server connects to MongoDB and reports that it is listening. Requests to `/users` return JSON records; POST, PUT, and DELETE requests perform their corresponding database operations. Invalid IDs, missing records, and database errors return JSON error messages with the applicable HTTP status.

## Result

A MongoDB-backed REST API was implemented with Express.js to create, retrieve, update, and delete user records.

## Conclusion

This experiment demonstrates REST resource routes, HTTP methods, Mongoose queries, ObjectId validation, and JSON responses for a backend service. The API is a basic user CRUD exercise and does not provide authentication.