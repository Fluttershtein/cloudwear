const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { logAudit } = require('../utils/auditLogger');

/**
 * Handle user registration
 */
exports.register = async (req, res, next) => {
  const { fullname, email, password, role } = req.body;
  try {
    // Check if email already exists
    const userExist = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userExist.rows.length > 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email is already registered in the system.' 
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    
    // Default role to 'Sales Manager' if not specified
    const userRole = role || 'Sales Manager';

    // Insert user into DB
    const newUser = await db.query(
      'INSERT INTO users (fullname, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, fullname, email, role, created_at',
      [fullname, email, passwordHash, userRole]
    );
    
    const user = newUser.rows[0];

    // Generate JWT Token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, fullname: user.fullname },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE }
    );

    // Audit log
    await logAudit(user.id, `Account created successfully for ${user.email} (Role: ${user.role})`);

    res.status(201).json({
      success: true,
      token,
      user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Handle user login
 */
exports.login = async (req, res, next) => {
  const { email, password } = req.body;
  try {
    // Check user exists
    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid email or password.' 
      });
    }

    const user = result.rows[0];

    // Check password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid email or password.' 
      });
    }

    // Generate JWT Token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, fullname: user.fullname },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE }
    );

    // Audit log
    await logAudit(user.id, `User logged in: ${user.email}`);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user.id,
        fullname: user.fullname,
        email: user.email,
        role: user.role,
        created_at: user.created_at
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Handle user logout
 */
exports.logout = async (req, res, next) => {
  try {
    if (req.user) {
      await logAudit(req.user.id, `User logged out: ${req.user.email}`);
    }
    res.status(200).json({
      success: true,
      message: 'Logged out successfully.'
    });
  } catch (error) {
    next(error);
  }
};
