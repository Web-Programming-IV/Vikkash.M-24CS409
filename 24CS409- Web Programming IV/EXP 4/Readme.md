# EXPERIMENT 04

## Title
User Authentication with JWT

## Aim
To implement registration and login in an Express API, store passwords as bcrypt hashes, issue a JSON Web Token after successful login, and protect a profile endpoint.

## Algorithm
1. Load the MongoDB and JWT configuration and connect the API to MongoDB.
2. Accept registration details and validate the name, email, and password.
3. Normalize the email, reject an existing account, hash the password, and save the user.
4. Accept login credentials and find the account using the normalized email.
5. Compare the submitted password with its stored hash.
6. If the credentials are valid, sign a JWT and return it with safe user information.
7. For a profile request, read the bearer token, verify its signature, and use its user ID to retrieve and return the profile.

## Software Required
Node.js, npm, MongoDB, Express.js, Mongoose, bcryptjs, jsonwebtoken, dotenv, CORS, and Nodemon.

## Program
Registration and login handlers are in `server/controllers/authController.js`. Password hashing and comparison are defined in `server/models/User.js`. `server/middleware/authMiddleware.js` verifies bearer tokens, while `server/routes/authRoutes.js` declares the routes.

The user model hashes a modified password before saving:

```js
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});
```

After a successful password comparison, the login handler signs a token:

```js
const token = jwt.sign(
  { userId: user._id.toString() },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN }
);
```

The API exposes `POST /api/auth/register`, `POST /api/auth/login`, and protected `GET /api/auth/profile`. Registration returns safe user information; it does not issue a token.

## Output
Valid registration creates an account with a hashed password. Valid login returns a JWT and safe user information. A verified bearer token allows access to the profile endpoint; invalid credentials or missing/invalid tokens return authentication errors. No execution screenshot is included in this README.

## Result
An authentication API was implemented with MongoDB user records, bcrypt password hashing, JWT login tokens, and a protected profile route.

## Date of Submission
20/12/2026
