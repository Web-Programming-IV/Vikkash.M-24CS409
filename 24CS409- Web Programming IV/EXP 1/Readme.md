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

### File 1: client/index.html

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>MERN Stack - User Management</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

### File 2: client/package.json

```json
{
  "name": "mern-user-management-client",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "axios": "^1.7.9",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "vite": "^6.0.7"
  }
}
```

### File 3: client/src/App.css

```css
:root {
  font-family: Arial, sans-serif;
  color: #222;
  background: #f4f6f8;
  font-synthesis: none;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
}

.container {
  width: min(100% - 32px, 640px);
  margin: 48px auto;
  padding: 28px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgb(0 0 0 / 8%);
}

h1 {
  margin-top: 0;
  font-size: 1.8rem;
}

.user-form {
  display: grid;
  gap: 10px;
}

.user-form input {
  width: 100%;
  padding: 10px;
  border: 1px solid #bbb;
  border-radius: 4px;
  font: inherit;
}

.user-form button {
  justify-self: start;
  margin-top: 6px;
  padding: 10px 16px;
  border: 0;
  border-radius: 4px;
  color: #fff;
  background: #1769aa;
  font: inherit;
  cursor: pointer;
}

.user-form button:hover {
  background: #10558c;
}

.message {
  margin: 16px 0;
}

.user-list {
  display: grid;
  gap: 10px;
  padding: 0;
  list-style: none;
}

.user-list li {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  overflow-wrap: anywhere;
}

@media (max-width: 480px) {
  .container {
    margin: 20px auto;
    padding: 20px;
  }

  .user-list li {
    flex-direction: column;
    gap: 4px;
  }
}
```

### File 4: client/src/App.jsx

```jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000/users";

function App() {
  const [users, setUsers] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadUsers() {
      try {
        const response = await axios.get(API_URL);
        setUsers(response.data);
      } catch (error) {
        setMessage(
          error.response?.data?.message || "Could not load users. Is the server running?"
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadUsers();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    try {
      const response = await axios.post(API_URL, { name, email });
      setUsers((currentUsers) => [response.data, ...currentUsers]);
      setName("");
      setEmail("");
      setMessage("User added successfully.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not add user.");
    }
  }

  return (
    <main className="container">
      <h1>MERN Stack - User Management</h1>

      <form onSubmit={handleSubmit} className="user-form">
        <label htmlFor="name">Name</label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Enter name"
          required
        />

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Enter email"
          required
        />

        <button type="submit">Add User</button>
      </form>

      {message && <p role="status" className="message">{message}</p>}

      <section>
        <h2>Users</h2>
        {isLoading ? (
          <p>Loading users...</p>
        ) : users.length === 0 ? (
          <p>No users added yet.</p>
        ) : (
          <ul className="user-list">
            {users.map((user) => (
              <li key={user._id}>
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default App;
```

### File 5: client/src/main.jsx

```jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./App.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

### File 6: server/.env.example

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/mern_user_management
PORT=5000
```

### File 7: server/models/User.js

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

### File 8: server/package.json

```json
{
  "name": "mern-user-management-server",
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

### File 9: server/server.js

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

app.get("/users", async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error("Could not retrieve users:", error);
    res.status(500).json({ message: "Could not retrieve users." });
  }
});

app.post("/users", async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body.email === "string" ? req.body.email.trim() : "";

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
The browser displays a user-entry form and the records returned by the API. Submitting a name and email adds the saved user to the visible list. Loading, empty-list, and request-message states are shown where applicable. No execution screenshot is included in this README.

## Result
A basic MERN application was implemented in which React communicates with an Express API and Mongoose stores and retrieves user records in MongoDB.

## Date of Submission
20/12/2026
