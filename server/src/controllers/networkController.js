const db = require('../config/db');
const { logAudit } = require('../utils/auditLogger');

/**
 * Get all network devices
 */
exports.getAllNetworkDevices = async (req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM network_devices ORDER BY id ASC');
    res.status(200).json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get network device by ID
 */
exports.getNetworkDeviceById = async (req, res, next) => {
  const { id } = req.params;
  try {
    const result = await db.query('SELECT * FROM network_devices WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Network device not found.'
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
 * Create a network device
 */
exports.createNetworkDevice = async (req, res, next) => {
  const { device_name, ip_address, device_type, status } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO network_devices (device_name, ip_address, device_type, status) VALUES ($1, $2, $3, $4) RETURNING *',
      [device_name, ip_address, device_type, status]
    );

    // Audit log
    await logAudit(
      req.user.id,
      `Added network device '${device_name}' (IP: ${ip_address}, Type: ${device_type}, Status: ${status})`
    );

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update an existing network device
 */
exports.updateNetworkDevice = async (req, res, next) => {
  const { id } = req.params;
  const { device_name, ip_address, device_type, status } = req.body;
  try {
    const selectRes = await db.query('SELECT * FROM network_devices WHERE id = $1', [id]);
    if (selectRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Network device not found.'
      });
    }
    const current = selectRes.rows[0];

    const result = await db.query(
      'UPDATE network_devices SET device_name = $1, ip_address = $2, device_type = $3, status = $4 WHERE id = $5 RETURNING *',
      [
        device_name || current.device_name,
        ip_address || current.ip_address,
        device_type || current.device_type,
        status || current.status,
        id
      ]
    );

    // Audit log
    await logAudit(
      req.user.id,
      `Updated network device '${result.rows[0].device_name}' (New Status: ${result.rows[0].status})`
    );

    res.status(200).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a network device
 */
exports.deleteNetworkDevice = async (req, res, next) => {
  const { id } = req.params;
  try {
    const selectRes = await db.query('SELECT device_name FROM network_devices WHERE id = $1', [id]);
    if (selectRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Network device not found.'
      });
    }

    await db.query('DELETE FROM network_devices WHERE id = $1', [id]);

    // Audit log
    await logAudit(req.user.id, `Deleted network device '${selectRes.rows[0].device_name}'`);

    res.status(200).json({
      success: true,
      message: 'Network device has been deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
