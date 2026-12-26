const jwt = require('jsonwebtoken');
const User = require('../models/User');

function configureSocketAuthentication(io, { UserModel = User } = {}) {
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (typeof token !== 'string' || !token) {
      return next(new Error('Authentication required.'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (typeof decoded === 'string' || typeof decoded.userId !== 'string') {
        return next(new Error('Authentication required.'));
      }

      const query = UserModel.findById(decoded.userId);
      const user = await (typeof query.select === 'function' ? query.select('name') : query);
      if (!user) return next(new Error('Authentication required.'));

      socket.data.userId = user._id.toString();
      socket.data.userName = user.name;
      return next();
    } catch {
      return next(new Error('Authentication required.'));
    }
  });
}

module.exports = configureSocketAuthentication;
