const db = require('../config/db');
const { logAudit } = require('../utils/auditLogger');

/**
 * Get all customers
 */
exports.getAllCustomers = async (req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM customers ORDER BY id ASC');
    res.status(200).json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single customer by ID
 */
exports.getCustomerById = async (req, res, next) => {
  const { id } = req.params;
  try {
    const result = await db.query('SELECT * FROM customers WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found.'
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
 * Create a new customer
 */
exports.createCustomer = async (req, res, next) => {
  const { company_name, contact_person, email, phone, address } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO customers (company_name, contact_person, email, phone, address) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [company_name, contact_person, email, phone, address]
    );

    // Audit log
    await logAudit(req.user.id, `Created customer account: ${company_name}`);

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update an existing customer
 */
exports.updateCustomer = async (req, res, next) => {
  const { id } = req.params;
  const { company_name, contact_person, email, phone, address } = req.body;
  try {
    const selectRes = await db.query('SELECT * FROM customers WHERE id = $1', [id]);
    if (selectRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found.'
      });
    }
    const current = selectRes.rows[0];

    const result = await db.query(
      'UPDATE customers SET company_name = $1, contact_person = $2, email = $3, phone = $4, address = $5 WHERE id = $6 RETURNING *',
      [
        company_name || current.company_name,
        contact_person !== undefined ? contact_person : current.contact_person,
        email !== undefined ? email : current.email,
        phone !== undefined ? phone : current.phone,
        address !== undefined ? address : current.address,
        id
      ]
    );

    // Audit log
    await logAudit(req.user.id, `Updated customer account: ${result.rows[0].company_name}`);

    res.status(200).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a customer
 */
exports.deleteCustomer = async (req, res, next) => {
  const { id } = req.params;
  try {
    const selectRes = await db.query('SELECT company_name FROM customers WHERE id = $1', [id]);
    if (selectRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found.'
      });
    }

    await db.query('DELETE FROM customers WHERE id = $1', [id]);

    // Audit log
    await logAudit(req.user.id, `Deleted customer: ${selectRes.rows[0].company_name}`);

    res.status(200).json({
      success: true,
      message: 'Customer has been deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
