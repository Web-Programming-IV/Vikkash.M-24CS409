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
The REST API and its route handlers are implemented in `server/server.js`. The user schema is defined in `server/models/User.js`.

Before a record lookup or mutation, the API validates its ID:

```js
function isValidUserId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}
```

The API supports `GET /users`, `POST /users`, `GET /users/:id`, `PUT /users/:id`, and `DELETE /users/:id`. Create and update operations require non-empty `name` and `email` values. Record lookup and mutation use Mongoose methods such as `findById`, `findByIdAndUpdate`, and `findByIdAndDelete`.

## Output
The running API returns user records as JSON. POST, PUT, and DELETE requests create, update, and remove records in MongoDB. Invalid IDs and missing users return error responses with appropriate HTTP status codes. No execution screenshot is included in this README.

## Result
A MongoDB-backed REST API was implemented with Express.js to perform CRUD operations on user records.

## Date of Submission
20/12/2026
