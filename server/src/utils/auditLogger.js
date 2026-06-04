const db = require('../config/db');

/**
 * Utility helper to log events to the audit_logs table
 * @param {number|null} userId - ID of the user performing the action
 * @param {string} action - Description of the action
 */
const logAudit = async (userId, action) => {
  try {
    // If no userId (e.g. login failure or guest actions), log with NULL user_id or a system user
    await db.query(
      'INSERT INTO audit_logs (user_id, action) VALUES ($1, $2)',
      [userId, action]
    );
  } catch (error) {
    console.error('Failed to log audit event in database:', error.message);
  }
};

module.exports = { logAudit };
