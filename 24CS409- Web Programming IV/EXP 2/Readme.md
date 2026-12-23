# EXPERIMENT 02

## Title
Building REST APIs with Express.js and MongoDB

## Aim
To implement REST API endpoints in Express.js and use Mongoose to create, retrieve, update, and delete user records in MongoDB.

## Algorithm
1. Load the server configuration, connect to MongoDB, and start the Express server.
2. Enable CORS and JSON request-body parsing.
3. Define the user schema and model with Mongoose.
4. For `GET /users`, retrieve and return all users, sorted by creation time.
5. For `POST /users`, validate the name and email, create the record, and return it.
6. For requests to `/users/:id`, validate the MongoDB ObjectId before accessing a record.
7. Implement `GET`, `PUT`, and `DELETE` operations for an individual user.
8. Return suitable JSON responses for invalid IDs, missing records, and database errors.

## Software Required
Node.js, npm, MongoDB, Express.js, Mongoose, dotenv, CORS, and Nodemon.

## Program

### File 1: server/.env.example

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/mern_user_management
PORT=5000
```

### File 2: server/models/User.js

```js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
```

### File 3: server/package.json

```json
{
  "name": "mern-user-management-exp2-server",
  "version": "1.0.0",
  "private": true,
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "mongoose": "^8.9.5"
  },
  "devDependencies": {
    "nodemon": "^3.1.9"
  }
}
```

### File 4: server/server.js

```js
require("dotenv").config();

const cors = require("cors");
const express = require("express");
const mongoose = require("mongoose");
const User = require("./models/User");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

function isValidUserId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

app.post("/users", async (req, res) => {
  const body = req.body || {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";

  if (!name || !email) {
    return res.status(400).json({ message: "Name and email are required." });
  }

  try {
    const user = await User.create({ name, email });
    res.status(201).json(user);
  } catch (error) {
    console.error("Could not add user:", error);
    res.status(500).json({ message: "Could not add user." });
  }
});

app.get("/users", async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error("Could not retrieve users:", error);
    res.status(500).json({ message: "Could not retrieve users." });
  }
});

app.get("/users/:id", async (req, res) => {
  const { id } = req.params;

  if (!isValidUserId(id)) {
    return res.status(400).json({ message: "Invalid user ID." });
  }

  try {
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json(user);
  } catch (error) {
    console.error("Could not retrieve user:", error);
    res.status(500).json({ message: "Could not retrieve user." });
  }
});

app.put("/users/:id", async (req, res) => {
  const { id } = req.params;

  if (!isValidUserId(id)) {
    return res.status(400).json({ message: "Invalid user ID." });
  }

  const body = req.body || {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";

  if (!name || !email) {
    return res.status(400).json({ message: "Name and email are required." });
  }

  try {
    const user = await User.findByIdAndUpdate(
      id,
      { name, email },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json(user);
  } catch (error) {
    console.error("Could not update user:", error);
    res.status(500).json({ message: "Could not update user." });
  }
});

app.delete("/users/:id", async (req, res) => {
  const { id } = req.params;

  if (!isValidUserId(id)) {
    return res.status(400).json({ message: "Invalid user ID." });
  }

  try {
    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json({
      message: "User deleted successfully.",
      user
    });
  } catch (error) {
    console.error("Could not delete user:", error);
    res.status(500).json({ message: "Could not delete user." });
  }
});

async function startServer() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not set. Add it to server/.env.");
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error("Could not start the server:", error.message);
  process.exit(1);
});
```

## Output
The running API returns user records as JSON. POST, PUT, and DELETE requests create, update, and remove records in MongoDB. Invalid IDs and missing users return error responses with appropriate HTTP status codes. No execution screenshot is included in this README.

## Result
A MongoDB-backed REST API was implemented with Express.js to perform CRUD operations on user records.

## Date of Submission
20/12/2026
