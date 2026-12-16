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
