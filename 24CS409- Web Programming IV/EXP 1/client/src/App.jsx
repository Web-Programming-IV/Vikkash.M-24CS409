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
