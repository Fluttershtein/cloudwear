const db = require('../config/db');

/**
 * Get all audit logs (Admin only)
 */
exports.getAuditLogs = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT al.id, al.action, al.timestamp, u.fullname, u.email, u.role 
       FROM audit_logs al
       LEFT JOIN users u ON al.user_id = u.id 
       ORDER BY al.timestamp DESC`
    );

    res.status(200).json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
};
