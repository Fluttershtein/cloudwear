const jwt = require('jsonwebtoken');

/**
 * Middleware to authenticate client requests using JWT
 */
const authenticateJWT = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'Access denied. No token provided.'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Contains id, email, role, fullname
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired security token.'
    });
  }
};

/**
 * Middleware to enforce role-based access control (RBAC)
 * @param {...string} roles - List of allowed roles for the route
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required.'
      });
    }

    // Always allow Admin full access
    if (req.user.role === 'Admin') {
      return next();
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Forbidden. This action is restricted to the following roles: [${roles.join(', ')}]`
      });
    }

    next();
  };
};

module.exports = {
  authenticateJWT,
  authorizeRoles
};
