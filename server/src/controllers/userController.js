const db = require('../config/db');
const bcrypt = require('bcryptjs');
const { logAudit } = require('../utils/auditLogger');

/**
 * Get all users (Admin only)
 */
exports.getAllUsers = async (req, res, next) => {
  try {
    const result = await db.query(
      'SELECT id, fullname, email, role, created_at FROM users ORDER BY id ASC'
    );
    res.status(200).json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single user by ID
 */
exports.getUserById = async (req, res, next) => {
  const { id } = req.params;
  try {
    // Only Admin or self can view details
    if (req.user.role !== 'Admin' && req.user.id !== parseInt(id)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. You can only view your own user profile.'
      });
    }

    const result = await db.query(
      'SELECT id, fullname, email, role, created_at FROM users WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found.'
      });
    }

    res.status(200).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new user (Admin only)
 */
exports.createUser = async (req, res, next) => {
  const { fullname, email, password, role } = req.body;
  try {
    // Check email exists
    const userExist = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userExist.rows.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Email already exists.'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    
    const userRole = role || 'Sales Manager';

    // Insert user
    const result = await db.query(
      'INSERT INTO users (fullname, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, fullname, email, role, created_at',
      [fullname, email, passwordHash, userRole]
    );

    // Audit log
    await logAudit(req.user.id, `Created new user account: ${email} (Role: ${userRole})`);

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user details
 */
exports.updateUser = async (req, res, next) => {
  const { id } = req.params;
  const { fullname, email, password, role } = req.body;
  try {
    // Only Admin or self can edit details
    if (req.user.role !== 'Admin' && req.user.id !== parseInt(id)) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. You can only edit your own user profile.'
      });
    }

    // Find user
    const selectRes = await db.query('SELECT * FROM users WHERE id = $1', [id]);
    if (selectRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found.'
      });
    }
    const currentUser = selectRes.rows[0];

    // Compute password hash if changing password
    let passwordHash = currentUser.password_hash;
    if (password) {
      const salt = await bcrypt.genSalt(10);
      passwordHash = await bcrypt.hash(password, salt);
    }

    // Only Admin can edit roles
    let userRole = currentUser.role;
    if (role && req.user.role === 'Admin') {
      userRole = role;
    }

    // Update
    const result = await db.query(
      'UPDATE users SET fullname = $1, email = $2, password_hash = $3, role = $4 WHERE id = $5 RETURNING id, fullname, email, role, created_at',
      [
        fullname || currentUser.fullname,
        email || currentUser.email,
        passwordHash,
        userRole,
        id
      ]
    );

    await logAudit(req.user.id, `Updated user profile details for user ID: ${id} (${result.rows[0].email})`);

    res.status(200).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete user (Admin only)
 */
exports.deleteUser = async (req, res, next) => {
  const { id } = req.params;
  try {
    // Prevent self-deletion
    if (req.user.id === parseInt(id)) {
      return res.status(400).json({
        success: false,
        error: 'You cannot delete your own account.'
      });
    }

    const selectRes = await db.query('SELECT email FROM users WHERE id = $1', [id]);
    if (selectRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found.'
      });
    }

    await db.query('DELETE FROM users WHERE id = $1', [id]);

    await logAudit(req.user.id, `Deleted user account: ${selectRes.rows[0].email}`);

    res.status(200).json({
      success: true,
      message: 'User account has been deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
