const db = require('../config/db');
const { logAudit } = require('../utils/auditLogger');

/**
 * Get all ERP records (linked with department names)
 */
exports.getAllErpRecords = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT er.id, er.department_id, er.budget, er.expenses, er.created_at, d.name as department_name 
       FROM erp_records er 
       JOIN departments d ON er.department_id = d.id 
       ORDER BY er.id ASC`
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
 * Get all departments (convenience endpoint for forms/dropdowns)
 */
exports.getDepartments = async (req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM departments ORDER BY name ASC');
    res.status(200).json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single ERP record by ID
 */
exports.getErpRecordById = async (req, res, next) => {
  const { id } = req.params;
  try {
    const result = await db.query(
      `SELECT er.id, er.department_id, er.budget, er.expenses, er.created_at, d.name as department_name 
       FROM erp_records er 
       JOIN departments d ON er.department_id = d.id 
       WHERE er.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'ERP record not found.'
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
 * Create new ERP record
 */
exports.createErpRecord = async (req, res, next) => {
  const { department_id, budget, expenses } = req.body;
  try {
    // Validate department exists
    const deptRes = await db.query('SELECT name FROM departments WHERE id = $1', [department_id]);
    if (deptRes.rows.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'The referenced department does not exist.'
      });
    }

    const result = await db.query(
      'INSERT INTO erp_records (department_id, budget, expenses) VALUES ($1, $2, $3) RETURNING *',
      [department_id, budget, expenses]
    );

    // Audit log
    await logAudit(req.user.id, `Created ERP record for department '${deptRes.rows[0].name}' (Budget: ${budget}, Expenses: ${expenses})`);

    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update an ERP record
 */
exports.updateErpRecord = async (req, res, next) => {
  const { id } = req.params;
  const { department_id, budget, expenses } = req.body;
  try {
    // Get existing
    const selectRes = await db.query('SELECT * FROM erp_records WHERE id = $1', [id]);
    if (selectRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'ERP record not found.'
      });
    }
    const current = selectRes.rows[0];

    const targetDeptId = department_id !== undefined ? department_id : current.department_id;
    
    // Validate department exists
    const deptRes = await db.query('SELECT name FROM departments WHERE id = $1', [targetDeptId]);
    if (deptRes.rows.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'The referenced department does not exist.'
      });
    }

    const newBudget = budget !== undefined ? budget : current.budget;
    const newExpenses = expenses !== undefined ? expenses : current.expenses;

    const result = await db.query(
      'UPDATE erp_records SET department_id = $1, budget = $2, expenses = $3 WHERE id = $4 RETURNING *',
      [targetDeptId, newBudget, newExpenses, id]
    );

    // Audit log
    await logAudit(req.user.id, `Updated ERP record for department '${deptRes.rows[0].name}' (New Budget: ${newBudget}, New Expenses: ${newExpenses})`);

    res.status(200).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete ERP record
 */
exports.deleteErpRecord = async (req, res, next) => {
  const { id } = req.params;
  try {
    const selectRes = await db.query(
      `SELECT er.id, d.name as department_name 
       FROM erp_records er 
       JOIN departments d ON er.department_id = d.id 
       WHERE er.id = $1`,
      [id]
    );

    if (selectRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'ERP record not found.'
      });
    }

    await db.query('DELETE FROM erp_records WHERE id = $1', [id]);

    // Audit log
    await logAudit(req.user.id, `Deleted ERP record for department '${selectRes.rows[0].department_name}'`);

    res.status(200).json({
      success: true,
      message: 'ERP record has been deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
