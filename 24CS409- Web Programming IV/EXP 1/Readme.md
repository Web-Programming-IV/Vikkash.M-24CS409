
# EXPERIMENT 01

## Title
Introduction to MERN Stack

## Aim
To understand the MERN Stack architecture and develop a simple web application using MongoDB, Express.js, React.js, and Node.js. The application stores and retrieves user details from a MongoDB database.

## Algorithm
1. Start the application development process.
2. Create a backend application using Node.js and Express.js.
3. Connect the backend application to MongoDB using Mongoose.
4. Create a User model to define the user details such as name and email.
5. Develop a REST API to insert user details into the database.
6. Develop another REST API to retrieve all user details.
7. Create a React.js frontend application.
8. Design a form to enter the user's name and email.
9. Use Axios to send user details from React to the backend API.
10. Store the received user details in MongoDB.
11. Retrieve and display the saved user details in the React application.
12. Stop the application.
## Software Required
• Visual Studio Code
• Node.js and npm
• MongoDB / MongoDB Atlas
• Express.js
• React.js

## Program
Backend-Server.js:


const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
    .connect("mongodb://127.0.0.1:27017/mern_demo")
    .then(() => console.log("MongoDB Connected"))
    .catch((err) => console.log(err));

// User Schema
const User = mongoose.model("User", {
    name: String,
    email: String
});

// Add User API
app.post("/users", async (req, res) => {
    try {
        const user = new User({
            name: req.body.name,
            email: req.body.email
        });

        await user.save();

        res.status(201).json({
            message: "User Added Successfully",
            user: user
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Get Users API
app.get("/users", async (req, res) => {
    try {
        const users = await User.find();
        res.json(users);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Start Server
app.listen(5000, () => {
    console.log("Server running on port 5000");
});


Frontend-App.jsx:


import React, { useState, useEffect } from "react";
import axios from "axios";

function App() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [users, setUsers] = useState([]);

    const API = "http://localhost:5000/users";

    // Fetch Users
    const getUsers = async () => {
        const response = await axios.get(API);
        setUsers(response.data);
    };

    useEffect(() => {
        getUsers();
    }, []);

    // Add User
    const addUser = async (e) => {
        e.preventDefault();

        await axios.post(API, { name, email });

        alert("User Added Successfully!");

        setName("");
        setEmail("");

        getUsers();
    };

    return (
        <div>
            <h1>MERN Stack - User Management</h1>

            <form onSubmit={addUser}>
                <input
                    type="text"
                    placeholder="Enter Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

                <br />
                <br />

                <input
                    type="email"
                    placeholder="Enter Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <br />
                <br />

                <button type="submit">Add User</button>
            </form>

            <h2>User Details</h2>

            {users.map((user) => (
                <div key={user._id}>
                    <p>Name: {user.name}</p>
                    <p>Email: {user.email}</p>
                    <hr />
                </div>
            ))}
        </div>
    );
}

export default App;


## Output
<img width="1917" height="971" alt="Screenshot 2026-12-15 204514" src="https://github.com/user-attachments/assets/a4d40353-4e70-48de-bf8c-70e586030045" />
## Result

Thus, a simple web application was successfully developed using the MERN Stack. The application demonstrates how MongoDB, Express.js, React.js, and Node.js work together to store and retrieve user information.

## Date of Submission
15/12/2026
