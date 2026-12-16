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
