const db = require('../config/db');
const { logAudit } = require('../utils/auditLogger');

/**
 * Get all cloud resources
 */
exports.getAllCloudResources = async (req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM cloud_resources ORDER BY id ASC');
    res.status(200).json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get cloud resource by ID
 */
exports.getCloudResourceById = async (req, res, next) => {
  const { id } = req.params;
  try {
    const result = await db.query('SELECT * FROM cloud_resources WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Cloud resource not found.'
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
 * Create cloud resource
 */
exports.createCloudResource = async (req, res, next) => {
  const { resource_name, resource_type, provider, status } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO cloud_resources (resource_name, resource_type, provider, status) VALUES ($1, $2, $3, $4) RETURNING *',
      [resource_name, resource_type, provider, status]
    );

    // Audit log
    await logAudit(req.user.id, `Created cloud resource '${resource_name}' (Type: ${resource_type}, Provider: ${provider})`);

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update cloud resource
 */
exports.updateCloudResource = async (req, res, next) => {
  const { id } = req.params;
  const { resource_name, resource_type, provider, status } = req.body;
  try {
    const selectRes = await db.query('SELECT * FROM cloud_resources WHERE id = $1', [id]);
    if (selectRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Cloud resource not found.'
      });
    }
    const current = selectRes.rows[0];

    const result = await db.query(
      'UPDATE cloud_resources SET resource_name = $1, resource_type = $2, provider = $3, status = $4 WHERE id = $5 RETURNING *',
      [
        resource_name || current.resource_name,
        resource_type || current.resource_type,
        provider || current.provider,
        status || current.status,
        id
      ]
    );

    // Audit log
    await logAudit(req.user.id, `Updated cloud resource status/details for '${result.rows[0].resource_name}'`);

    res.status(200).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete cloud resource
 */
exports.deleteCloudResource = async (req, res, next) => {
  const { id } = req.params;
  try {
    const selectRes = await db.query('SELECT resource_name FROM cloud_resources WHERE id = $1', [id]);
    if (selectRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Cloud resource not found.'
      });
    }

    await db.query('DELETE FROM cloud_resources WHERE id = $1', [id]);

    // Audit log
    await logAudit(req.user.id, `Deleted cloud resource '${selectRes.rows[0].resource_name}'`);

    res.status(200).json({
      success: true,
      message: 'Cloud resource has been deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
