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

### File 1: server/.env.example

```dotenv
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/smartroom
JWT_SECRET=change_me
JWT_EXPIRES_IN=1h
```

### File 2: server/config/db.js

```js
const mongoose = require('mongoose');

async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is not configured.');
  }

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB.');
}

module.exports = connectDB;
```

### File 3: server/controllers/authController.js

```js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function toSafeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

async function register(req, res) {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
  const { name, email, password } = body;

  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({
      message: 'Name, email, and password are required.',
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(normalizedEmail)) {
    return res.status(400).json({ message: 'Enter a valid email address.' });
  }

  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  try {
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    return res.status(201).json({
      message: 'Registration successful.',
      user: toSafeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    throw error;
  }
}

async function login(req, res) {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
  const { email, password } = body;

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  const token = jwt.sign(
    { userId: user._id.toString() },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

  return res.status(200).json({
    message: 'Login successful.',
    token,
    user: toSafeUser(user),
  });
}

async function getProfile(req, res) {
  const user = await User.findById(req.userId);

  if (!user) {
    return res.status(404).json({ message: 'User profile not found.' });
  }

  return res.status(200).json({ user: toSafeUser(user) });
}

module.exports = {
  register,
  login,
  getProfile,
};
```

### File 4: server/middleware/authMiddleware.js

```js
const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const authorization = req.get('Authorization');

  if (!authorization) {
    return res.status(401).json({ message: 'Authorization token is required.' });
  }

  const [scheme, token, ...extraParts] = authorization.trim().split(/\s+/);

  if (scheme.toLowerCase() !== 'bearer' || !token || extraParts.length > 0) {
    return res.status(401).json({
      message: 'Authorization header must use the Bearer token format.',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (typeof decoded === 'string' || typeof decoded.userId !== 'string') {
      return res.status(401).json({ message: 'Invalid or expired token.' });
    }

    req.userId = decoded.userId;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

module.exports = authenticateToken;
```

### File 5: server/models/User.js

```js
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
```

### File 6: server/package.json

```json
{
  "name": "server",
  "version": "1.0.0",
  "description": "JWT authentication API for the SmartRoom roommate expense splitter",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs",
  "dependencies": {
    "bcryptjs": "^3.0.3",
    "cors": "^2.8.6",
    "dotenv": "^18.0.10",
    "express": "^5.3.0",
    "jsonwebtoken": "^9.0.3",
    "mongoose": "^9.13.6"
  },
  "devDependencies": {
    "nodemon": "^3.1.14"
  }
}
```

### File 7: server/routes/authRoutes.js

```js
const express = require('express');
const {
  getProfile,
  login,
  register,
} = require('../controllers/authController');
const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/profile', authenticateToken, getProfile);

module.exports = router;
```

### File 8: server/server.js

```js
require('dotenv').config();

const cors = require('cors');
const express = require('express');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');

const app = express();
const port = Number(process.env.PORT) || 5000;

if (!process.env.MONGO_URI) {
  console.error('MONGO_URI is required. Add it to the server .env file.');
  process.exit(1);
}

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET is required and must contain at least 32 characters.');
  process.exit(1);
}

if (!process.env.JWT_EXPIRES_IN) {
  console.error('JWT_EXPIRES_IN is required. For example, set it to 1h.');
  process.exit(1);
}

app.use(cors());
app.use(express.json({ limit: '10kb' }));
app.use('/api/auth', authRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  console.error(error);
  return res.status(500).json({ message: 'An unexpected server error occurred.' });
});

async function startServer() {
  await connectDB();
  app.listen(port, () => {
    console.log(`SmartRoom authentication API is listening on port ${port}.`);
  });
}

startServer().catch((error) => {
  console.error('Unable to start the authentication API:', error.message);
  process.exitCode = 1;
});
```

## Output
Valid registration creates an account with a hashed password. Valid login returns a JWT and safe user information. A verified bearer token allows access to the profile endpoint; invalid credentials or missing/invalid tokens return authentication errors. No execution screenshot is included in this README.

## Result
An authentication API was implemented with MongoDB user records, bcrypt password hashing, JWT login tokens, and a protected profile route.

## Date of Submission
20/12/2026
