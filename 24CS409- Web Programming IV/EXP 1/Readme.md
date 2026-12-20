# EXP 1: Introduction to MERN Stack

## Project information

- **Project:** SmartRoom – Roommate Expense Splitter
- **Experiment:** 1
- **Technologies:** MongoDB, Mongoose, Node.js, Express, React, Vite, Axios, and CSS

## Aim

To introduce the MERN stack by connecting a React user interface to an Express and MongoDB backend, and to demonstrate basic user-record creation and display.

## Introduction

MERN is a web development stack made up of MongoDB, Express, React, and Node.js. In this introductory SmartRoom exercise, the backend stores simple user records in MongoDB. The React page retrieves and displays those records and submits a form to add another one. This is a basic user-management demonstration; it is not the complete roommate expense application.

## Technologies used

- **MongoDB and Mongoose:** Persistent storage and the `User` schema.
- **Node.js and Express:** HTTP server and `/users` API.
- **React and Vite:** Client interface and development server.
- **Axios:** HTTP requests from React to Express.
- **CORS and dotenv:** Cross-origin requests and server environment configuration.

## Project folder structure

```text
EXP 1/
├── .gitignore
├── Readme.md
├── client/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       └── main.jsx
└── server/
    ├── .env.example
    ├── package.json
    ├── package-lock.json
    ├── server.js
    └── models/
        └── User.js
```

## Implementation details

- `server/models/User.js` defines a Mongoose user with a required, trimmed name and email and automatic `createdAt`/`updatedAt` timestamps.
- `server/server.js` connects to MongoDB, enables CORS and JSON request bodies, and implements `GET /users` and `POST /users`. The GET route sorts newest records first. The POST route requires non-empty name and email fields.
- `client/src/App.jsx` loads the user list when the page mounts, submits the add-user form with Axios, and shows loading, empty, and request-message states.
- `client/src/main.jsx` mounts the React application; `client/src/App.css` styles the page.

The client uses `http://localhost:5000/users` as its API URL. No authentication or password handling is implemented in this experiment.

## Installation and setup

Install dependencies separately in the client and server directories:

```powershell
Set-Location "24CS409- Web Programming IV\EXP 1\server"
npm install
```

Copy `server/.env.example` to `server/.env` and set your own MongoDB connection string. For example, use the placeholder below rather than committing credentials:

```dotenv
MONGO_URI=<your MongoDB connection string>
PORT=5000
```

The example connection string in the environment template is for local development. Use your own value if MongoDB is hosted elsewhere. Keep `server/.env` private.

In a second terminal:

```powershell
Set-Location "24CS409- Web Programming IV\EXP 1\client"
npm install
```

## Execution instructions

Start the backend first. Its `dev` script runs Nodemon; its `start` script runs Node directly.

**Terminal 1 — backend**

```powershell
Set-Location "24CS409- Web Programming IV\EXP 1\server"
npm run dev
```

**Terminal 2 — frontend**

```powershell
Set-Location "24CS409- Web Programming IV\EXP 1\client"
npm run dev
```

Open the Vite URL printed in the client terminal. The client also provides `npm run build` and `npm run preview` scripts.

## Expected output

The page displays a user-entry form and a user list. Existing records are requested from MongoDB through `GET /users`; submitting a valid name and email sends `POST /users` and adds the returned record to the list. An empty list, loading text, or request error message is displayed as applicable.

## Result

A basic MERN application was assembled: React communicates with an Express API, and Mongoose reads and creates MongoDB user records.

## Conclusion

This experiment introduces the data flow between a React client, an Express/Node.js server, and MongoDB. It demonstrates the core MERN stack without adding later SmartRoom functionality such as authentication or expense splitting.
