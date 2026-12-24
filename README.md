# SmartRoom — Roommate Expense Splitter

### Web Programming IV · MERN Stack Project Portfolio

[![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Express](https://img.shields.io/badge/Express.js-API-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Runtime-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Vite](https://img.shields.io/badge/Vite-Frontend%20tooling-646CFF?logo=vite&logoColor=white)](https://vite.dev/)

This repository contains the Web Programming IV experiments for **24CS409**. Its main project is **SmartRoom**, a MERN-stack learning project that grows across the experiments from basic client/server communication into a roommate expense dashboard with authentication, MongoDB-backed data, and real-time and analytics extensions.

> **Repository note:** The course folder contains **EXP 1 through EXP 10**. EXP 10 is included in the index because it exists in the repository; its supplied worksheet is still a placeholder and it currently contains no application source code.

## SmartRoom overview

SmartRoom explores how roommates can organize shared rooms, record expenses, and understand each member’s share and balance. The experiments build on one another: early work demonstrates the MERN stack and a React dashboard, while later work connects the UI to authenticated APIs and adds live updates and MongoDB reporting.

The experiments are separate learning snapshots, not a single root-level application. EXP 9 is the most advanced implementation in this repository and is focused on MongoDB-backed expense analytics.

### Features demonstrated

- User registration and login, password hashing, and JWT-protected API routes.
- Room and member data, shared expenses, payer/member shares, and balance calculations.
- React dashboards with form validation, loading/error states, and data display controls.
- Room-scoped real-time events, activity notifications, and online presence in EXP 7.
- MongoDB aggregation summaries, indexed expense queries, filtering, sorting, pagination, and query-plan diagnostics in EXP 9.

These capabilities are documented across the experiments; not every experiment contains every feature.

## Technology stack

| Area | Technologies used |
| --- | --- |
| Frontend | React, JavaScript, Vite, HTML, CSS, Axios |
| Backend | Node.js, Express.js |
| Data | MongoDB, Mongoose |
| Authentication | JSON Web Token (JWT), bcryptjs |
| Real-time (EXP 7) | Socket.IO, socket.io-client |
| Testing | Node.js built-in test runner; `mongodb-memory-server` in EXP 9 server tests |

The exact dependencies vary by experiment. See each experiment’s `client/package.json` and/or `server/package.json` for its dependency list.

## Experiment index

| Experiment | Actual experiment topic | Description | Source code |
| --- | --- | --- | --- |
| [EXP 1](./24CS409-%20Web%20Programming%20IV/EXP%201/) | Introduction to MERN Stack | Connects a React client to an Express/Node.js API and stores and displays user records with MongoDB. | [Browse EXP 1](./24CS409-%20Web%20Programming%20IV/EXP%201/) |
| [EXP 2](./24CS409-%20Web%20Programming%20IV/EXP%202/) | Building REST APIs with Express.js and MongoDB | Implements user-record CRUD endpoints with Express and Mongoose, including request and record validation. | [Browse EXP 2](./24CS409-%20Web%20Programming%20IV/EXP%202/) |
| [EXP 3](./24CS409-%20Web%20Programming%20IV/EXP%203/) | Building the Frontend with React | Builds a component-based SmartRoom shared-expense dashboard using React state and sample/local data. | [Browse EXP 3](./24CS409-%20Web%20Programming%20IV/EXP%203/) |
| [EXP 4](./24CS409-%20Web%20Programming%20IV/EXP%204/) | User Authentication with JWT | Adds registration and login, bcrypt password hashes, JWT issuance, and a protected profile endpoint. | [Browse EXP 4](./24CS409-%20Web%20Programming%20IV/EXP%204/) |
| [EXP 5](./24CS409-%20Web%20Programming%20IV/EXP%205/) | Form Validation and Error Handling in React | Adds field-level validation and error feedback to SmartRoom forms, with tests for validation utilities. | [Browse EXP 5](./24CS409-%20Web%20Programming%20IV/EXP%205/) |
| [EXP 6](./24CS409-%20Web%20Programming%20IV/EXP%206/) | Connecting Frontend and Backend in a Full-Stack Application | Connects the React application to authenticated MongoDB-backed APIs for accounts, rooms, and expenses. | [Browse EXP 6](./24CS409-%20Web%20Programming%20IV/EXP%206/) |
| [EXP 7](./24CS409-%20Web%20Programming%20IV/EXP%207/) | Real-Time Web Application using WebSockets | Extends SmartRoom with authenticated, room-scoped Socket.IO updates, notifications, activity, and presence. | [Browse EXP 7](./24CS409-%20Web%20Programming%20IV/EXP%207/) |
| [EXP 8](./24CS409-%20Web%20Programming%20IV/EXP%208/) | Integrating MongoDB with React for Data Display | Retrieves room, member, expense, and balance data from MongoDB through protected APIs and displays it in React. | [Browse EXP 8](./24CS409-%20Web%20Programming%20IV/EXP%208/) |
| [EXP 9](./24CS409-%20Web%20Programming%20IV/EXP%209/) | Advanced Data Operations with MongoDB | Adds room-scoped aggregation reports, indexed expense queries, filters, sorting, pagination, and query diagnostics. | [Browse EXP 9](./24CS409-%20Web%20Programming%20IV/EXP%209/) |
| [EXP 10](./24CS409-%20Web%20Programming%20IV/EXP%2010/) | Deployment of MERN Application on Cloud | The folder contains a deployment worksheet and a blank experiment README; the worksheet’s title and aim are placeholders, and no implementation is present. | [Browse EXP 10 folder](./24CS409-%20Web%20Programming%20IV/EXP%2010/) |

Each experiment folder contains its own `Readme.md` with its specific aim, implementation, and result where provided. EXP 10’s worksheet is not complete, so no deployment steps or outcome are claimed here.

## Project structure

```text
Vikkash.M-24CS409/
├── README.md
└── 24CS409- Web Programming IV/
    ├── EXP 1/       # MERN introduction; React client and Express/MongoDB server
    ├── EXP 2/       # Express and MongoDB REST API
    ├── EXP 3/       # React SmartRoom frontend
    ├── EXP 4/       # JWT authentication API
    ├── EXP 5/       # React form validation and error handling
    ├── EXP 6/       # Full-stack SmartRoom client and server
    ├── EXP 7/       # Full-stack app with Socket.IO
    ├── EXP 8/       # MongoDB-backed React data display
    ├── EXP 9/       # MongoDB analytics and query operations
    └── EXP 10/      # Cloud deployment worksheet (no source implementation)
```

Where an experiment has a runnable application, its frontend and backend are in separate `client/` and `server/` directories. The source and README for each experiment are linked in the [experiment index](#experiment-index).

## Run SmartRoom (EXP 9)

EXP 9 is the recommended starting point for the latest SmartRoom implementation. It requires **Node.js 20.19 or newer**, npm, and **MongoDB 7 or newer**. It is an analytics-focused app that follows the EXP 8 `User`, `Room`, and `Expense` schema; use the same MongoDB database as EXP 8 and ensure it contains SmartRoom data.

1. Start MongoDB and open two terminals at the repository root.
2. Install the server dependencies and create its local environment file:

   ```powershell
   Set-Location "24CS409- Web Programming IV\EXP 9\server"
   npm install
   Copy-Item .env.example .env
   ```

   Edit `server/.env` and set `MONGO_URI` to your MongoDB connection string, `JWT_SECRET` to a private value of at least 32 characters, `PORT` to `5000`, and `CLIENT_URL` to `http://localhost:5173`. Keep `.env` private; do not commit credentials.

3. Start the API:

   ```powershell
   npm run dev
   ```

4. In the second terminal, install and start the React client:

   ```powershell
   Set-Location "24CS409- Web Programming IV\EXP 9\client"
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```

   The client uses `VITE_API_URL` when set and otherwise defaults to `http://localhost:5000/api`. Open the local URL printed by Vite (normally `http://localhost:5173`).

### Tests and production build

Run the EXP 9 server tests and build the client from their respective directories:

```powershell
# From 24CS409- Web Programming IV\EXP 9\server
npm test

# From 24CS409- Web Programming IV\EXP 9\client
npm run build
```

The server test suite uses `mongodb-memory-server` for an isolated test database. Other experiments have their own package manifests and setup requirements; use their experiment README and `.env.example` files when running them.

## Screenshots and output previews

No application screenshots or captured output previews are currently included in the repository. The tracked `hero.png` under EXP 3 is an illustration asset, not an application screenshot.

## Author

**Vikkash M**  
Web Programming IV · 24CS409
