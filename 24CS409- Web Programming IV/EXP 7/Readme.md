# EXPERIMENT 07

## Title
Real-Time Web Application using WebSockets

## Aim
To extend SmartRoom with authenticated, room-scoped real-time updates for expenses, repayments, room membership, online presence, notifications, and activity.

## Algorithm
1. Load environment settings, connect to MongoDB, and start Express with Socket.IO.
2. Authenticate HTTP and socket clients using JWT.
3. Verify MongoDB room membership before allowing a socket to join a room channel.
4. Save expense, payment, membership, and activity changes through the REST API.
5. Broadcast the corresponding event to the authorized room only after the database operation succeeds.
6. Update the affected client view, presence indicators, notifications, and activity feed.
7. Remove socket event listeners and update presence when a client leaves or disconnects.

## Software Required
Node.js, npm, MongoDB, Express.js, Mongoose, React, Vite, Socket.IO, socket.io-client, JWT, bcryptjs, Axios, and a web browser.

## Program
The server-side socket authentication and room-event logic are implemented in `server/sockets/socketAuth.js` and `server/sockets/socketHandler.js`. `server/utils/roomEvents.js` defines room channels. On the client, `client/src/context/SocketContext.jsx`, `client/src/hooks/useSocket.js`, and `client/src/services/socket.js` manage the socket connection and subscriptions.

Before joining a room channel, the server checks that the authenticated user belongs to the room:

```js
const authorized = await RoomModel.exists({
  _id: roomId,
  members: socket.data.userId
});
if (!authorized) {
  return acknowledge({ ok: false, message: 'You are not a member of this room.' });
}
```

The client authenticates the socket with its token. REST remains responsible for durable data changes; room events notify clients to refresh the affected data. The application handles expense, payment, membership, activity, invitation, and presence events.

## Output
In a configured two-user session, room members can see authorized room updates and online-presence changes without refreshing the page. The implementation includes socket authorization and event tests; persistent live behavior requires MongoDB and the configured API. No execution screenshot is included in this README.

## Result
SmartRoom was extended with JWT-authenticated Socket.IO connections, membership-checked room channels, and real-time notifications for room activity and presence.

## Date of Submission
20/12/2026
