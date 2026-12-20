# EXP 4: User Authentication with JWT

## Project information

- **Project:** SmartRoom – Roommate Expense Splitter
- **Experiment:** 4
- **Technologies:** Node.js, Express.js, MongoDB, Mongoose, JSON Web Token (JWT), bcryptjs, dotenv, CORS, and Nodemon
- **Application scope:** Authentication API only; this experiment folder does not contain a frontend.

## Aim

To implement user registration and login in an Express API, securely hash account passwords, issue JWTs after login, and protect a profile endpoint by verifying the bearer token.

## Introduction

Authentication confirms the identity of a user. In this experiment, account data is stored in MongoDB through Mongoose. Passwords are hashed with bcryptjs rather than stored as plain text. A successful login returns a signed JWT, which a client can send in the `Authorization: Bearer <token>` header when requesting the protected profile route. The API does not include room or expense routes in this experiment.

## Technologies used

- **Node.js and Express.js:** API server and authentication routes.
- **MongoDB and Mongoose:** User records and database connection.
- **bcryptjs:** Password hashing and password comparison.
- **jsonwebtoken:** Signing login tokens and verifying bearer tokens.
- **dotenv:** Environment configuration.
- **CORS:** Cross-origin API requests.
- **Nodemon:** Development server restarts.

## Project folder structure

```text
EXP 4/
├── Readme.md
├── User Authentication with JWT.docx
└── server/
    ├── .env.example
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    ├── server.js
    ├── config/
    │   └── db.js
    ├── controllers/
    │   └── authController.js
    ├── middleware/
    │   └── authMiddleware.js
    ├── models/
    │   └── User.js
    └── routes/
        └── authRoutes.js
```

## Implementation details

- `server/config/db.js` validates `MONGO_URI` and connects Mongoose to MongoDB.
- `server/models/User.js` defines name, normalized unique email, and password fields. The password field is excluded from normal queries. A Mongoose save hook hashes modified passwords with bcryptjs using 12 salt rounds; the model also defines password comparison.
- `server/controllers/authController.js` validates registration and login input. Registration normalizes email, checks email syntax, and reports duplicate accounts. It returns a safe user object but does not issue a token during registration. Login compares the supplied password with the stored hash and, on success, returns a signed JWT and safe user data. The profile action returns only safe account fields.
- `server/middleware/authMiddleware.js` requires a Bearer token, verifies its signature with `JWT_SECRET`, and sets `req.userId` for the protected request.
- `server/routes/authRoutes.js` registers the authentication routes. `server/server.js` loads configuration, checks required JWT settings, connects to MongoDB, and mounts the routes under `/api/auth`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register an account; returns safe user information. |
| `POST` | `/api/auth/login` | Public | Validate credentials and return a JWT and safe user information. |
| `GET` | `/api/auth/profile` | Bearer JWT required | Return the authenticated user's safe profile. |

## Installation and setup

Install dependencies in the server directory:

```powershell
Set-Location "24CS409- Web Programming IV\EXP 4\server"
npm install
```

Copy `.env.example` to `.env`, then supply private values for your MongoDB connection and JWT secret. For example:

```dotenv
PORT=5000
MONGO_URI=<your MongoDB connection string>
JWT_SECRET=<your random secret, at least 32 characters>
JWT_EXPIRES_IN=<token lifetime, for example 1h>
```

`MONGO_URI`, `JWT_SECRET`, and `JWT_EXPIRES_IN` are required by the server. Keep `.env` out of source control and never publish real secrets.

## Execution instructions

Start the authentication API from `EXP 4/server`:

```powershell
npm run dev
```

The package also provides `npm start` to run `node server.js`. There is no frontend in this experiment. A client or API tool can send JSON requests to the endpoints above; include the returned token as `Authorization: Bearer <token>` when requesting the profile.

## Expected output

The API connects to MongoDB and listens on the configured port. Valid registration creates a hashed-password account and returns its safe profile. Valid login returns a JWT; invalid credentials receive HTTP 401. A valid bearer token permits a profile response without the password field, while absent or invalid tokens receive HTTP 401.

## Result

An Express authentication API was implemented with MongoDB user storage, bcrypt password hashing, JWT login tokens, and a protected profile route.

## Conclusion

This experiment demonstrates the server-side authentication flow: validate credentials, store passwords as hashes, issue a signed token on login, and verify that token before returning protected profile data.