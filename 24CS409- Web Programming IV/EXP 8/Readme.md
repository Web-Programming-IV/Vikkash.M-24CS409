# EXPERIMENT 08

## Title
Displaying MongoDB Data in React

## Aim
To retrieve authenticated room, member, expense, and balance records from MongoDB through an Express API and display them in a React application.

## Algorithm
1. Configure MongoDB and JWT settings, then start the Express API and connect to the database.
2. Register or sign in to obtain a JWT and request the user's profile.
3. Request the rooms belonging to the authenticated user.
4. When a room is selected, verify membership on the server and retrieve its details, members, expenses, and balance summary.
5. Populate related member and payer data and return the records as JSON without exposing password hashes.
6. Render the selected room and its records in React.
7. Apply search, category and payment-status filters, sorting, refresh, loading, empty, and error states to the displayed data.

## Software Required
Node.js, npm, MongoDB, Express.js, Mongoose, React, Vite, Axios, JWT, bcryptjs, and a web browser.

## Program
The frontend data-loading logic is in `client/src/hooks/useRoomData.js`, and Axios requests are defined in `client/src/services/api.js`. Server-side room and expense reads are implemented in `server/controllers/roomController.js` and `server/controllers/expenseController.js`. Authentication and room membership are checked before private data is returned.

The server restricts room lookup to rooms that include the authenticated user:

```js
const room = await Room.findOne({
  _id: roomId,
  members: req.userId
});
if (!room) throw new AppError(404, 'Room not found.');
```

The frontend requests room details, expenses, and balances for the selected room and renders the returned MongoDB data. Its search, filter, and sort controls operate on the fetched data; room and expense records are not replaced with sample browser data.

## Output
After authentication, the dashboard displays rooms and the selected room's members, expenses, and balance summary. Users can switch rooms, search and filter expense records, change sorting, and refresh the view. Loading, empty, and request-error states are also presented. No execution screenshot is included in this README.

## Result
Authenticated MongoDB records were retrieved through Express and Mongoose endpoints and displayed dynamically in React, with room-membership checks and data-view controls.

## Date of Submission
20/12/2026
