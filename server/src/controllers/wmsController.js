const db = require('../config/db');
const { logAudit } = require('../utils/auditLogger');

// ==========================================
// WAREHOUSE CRUD
// ==========================================

/**
 * Get all warehouses
 */
exports.getAllWarehouses = async (req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM warehouses ORDER BY id ASC');
    res.status(200).json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get warehouse by ID
 */
exports.getWarehouseById = async (req, res, next) => {
  const { id } = req.params;
  try {
    const result = await db.query('SELECT * FROM warehouses WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Warehouse not found.'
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
 * Create warehouse
 */
exports.createWarehouse = async (req, res, next) => {
  const { warehouse_name, location, capacity } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO warehouses (warehouse_name, location, capacity) VALUES ($1, $2, $3) RETURNING *',
      [warehouse_name, location, capacity]
    );

    await logAudit(req.user.id, `Created warehouse '${warehouse_name}' (Location: ${location}, Capacity: ${capacity})`);

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update warehouse
 */
exports.updateWarehouse = async (req, res, next) => {
  const { id } = req.params;
  const { warehouse_name, location, capacity } = req.body;
  try {
    const selectRes = await db.query('SELECT * FROM warehouses WHERE id = $1', [id]);
    if (selectRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Warehouse not found.'
      });
    }
    const current = selectRes.rows[0];

    const result = await db.query(
      'UPDATE warehouses SET warehouse_name = $1, location = $2, capacity = $3 WHERE id = $4 RETURNING *',
      [
        warehouse_name || current.warehouse_name,
        location !== undefined ? location : current.location,
        capacity !== undefined ? capacity : current.capacity,
        id
      ]
    );

    await logAudit(req.user.id, `Updated warehouse '${result.rows[0].warehouse_name}' details.`);

    res.status(200).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete warehouse
 */
exports.deleteWarehouse = async (req, res, next) => {
  const { id } = req.params;
  try {
    const selectRes = await db.query('SELECT warehouse_name FROM warehouses WHERE id = $1', [id]);
    if (selectRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Warehouse not found.'
      });
    }

    await db.query('DELETE FROM warehouses WHERE id = $1', [id]);

    await logAudit(req.user.id, `Deleted warehouse '${selectRes.rows[0].warehouse_name}' and cascade deleted its inventory`);

    res.status(200).json({
      success: true,
      message: 'Warehouse and all its inventory items have been deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// INVENTORY CRUD
// ==========================================

/**
 * Get all inventory records with warehouse details
 */
exports.getAllInventory = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT i.id, i.warehouse_id, i.product_name, i.quantity, i.stock_status, w.warehouse_name 
       FROM inventory i 
       JOIN warehouses w ON i.warehouse_id = w.id 
       ORDER BY i.id ASC`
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
 * Get single inventory record
 */
exports.getInventoryById = async (req, res, next) => {
  const { id } = req.params;
  try {
    const result = await db.query(
      `SELECT i.id, i.warehouse_id, i.product_name, i.quantity, i.stock_status, w.warehouse_name 
       FROM inventory i 
       JOIN warehouses w ON i.warehouse_id = w.id 
       WHERE i.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Inventory record not found.'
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
 * Create inventory item
 */
exports.createInventory = async (req, res, next) => {
  const { warehouse_id, product_name, quantity, stock_status } = req.body;
  try {
    // Validate warehouse
    const whRes = await db.query('SELECT warehouse_name FROM warehouses WHERE id = $1', [warehouse_id]);
    if (whRes.rows.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'The referenced warehouse does not exist.'
      });
    }

    const status = stock_status || 'In Stock';

    const result = await db.query(
      'INSERT INTO inventory (warehouse_id, product_name, quantity, stock_status) VALUES ($1, $2, $3, $4) RETURNING *',
      [warehouse_id, product_name, quantity || 0, status]
    );

    await logAudit(
      req.user.id,
      `Added product '${product_name}' (Quantity: ${quantity || 0}, Status: ${status}) to warehouse '${whRes.rows[0].warehouse_name}'`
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
 * Update inventory details
 */
exports.updateInventory = async (req, res, next) => {
  const { id } = req.params;
  const { warehouse_id, product_name, quantity, stock_status } = req.body;
  try {
    // Get current
    const selectRes = await db.query('SELECT * FROM inventory WHERE id = $1', [id]);
    if (selectRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Inventory record not found.'
      });
    }
    const current = selectRes.rows[0];

    const targetWhId = warehouse_id !== undefined ? warehouse_id : current.warehouse_id;
    // Validate warehouse
    const whRes = await db.query('SELECT warehouse_name FROM warehouses WHERE id = $1', [targetWhId]);
    if (whRes.rows.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'The referenced warehouse does not exist.'
      });
    }

    const finalName = product_name || current.product_name;
    const finalQty = quantity !== undefined ? quantity : current.quantity;
    const finalStatus = stock_status || current.stock_status;

    const result = await db.query(
      'UPDATE inventory SET warehouse_id = $1, product_name = $2, quantity = $3, stock_status = $4 WHERE id = $5 RETURNING *',
      [targetWhId, finalName, finalQty, finalStatus, id]
    );

    await logAudit(
      req.user.id,
      `Updated inventory item ID: ${id} ('${finalName}', Qty: ${finalQty}, Status: ${finalStatus})`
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
 * Delete inventory item
 */
exports.deleteInventory = async (req, res, next) => {
  const { id } = req.params;
  try {
    const selectRes = await db.query('SELECT product_name FROM inventory WHERE id = $1', [id]);
    if (selectRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Inventory record not found.'
      });
    }

    await db.query('DELETE FROM inventory WHERE id = $1', [id]);

    await logAudit(req.user.id, `Deleted inventory item '${selectRes.rows[0].product_name}'`);

    res.status(200).json({
      success: true,
      message: 'Inventory item has been deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
