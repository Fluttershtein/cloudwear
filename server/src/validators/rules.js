const { body, validationResult } = require('express-validator');

/**
 * Midleware to check for validation errors and return standard responses
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

const registerRules = [
  body('fullname')
    .trim()
    .notEmpty().withMessage('Full name is required.')
    .isLength({ max: 100 }).withMessage('Full name must be under 100 characters.'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email address is required.')
    .isEmail().withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required.')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.'),
  body('role')
    .optional()
    .isIn(['Admin', 'Network Engineer', 'Warehouse Manager', 'Sales Manager', 'Finance Manager'])
    .withMessage('Invalid role selected.')
];

const loginRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email address is required.')
    .isEmail().withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required.')
];

const customerRules = [
  body('company_name')
    .trim()
    .notEmpty().withMessage('Company name is required.')
    .isLength({ max: 150 }).withMessage('Company name must be under 150 characters.'),
  body('contact_person')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Contact person must be under 100 characters.'),
  body('email')
    .optional({ checkFalsy: true })
    .trim()
    .isEmail().withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('phone')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('Phone number must be under 50 characters.'),
  body('address')
    .optional()
    .trim()
];

const erpRecordRules = [
  body('department_id')
    .notEmpty().withMessage('Department ID is required.')
    .isInt().withMessage('Department ID must be an integer.'),
  body('budget')
    .notEmpty().withMessage('Budget is required.')
    .isNumeric().withMessage('Budget must be a numeric value.'),
  body('expenses')
    .notEmpty().withMessage('Expenses is required.')
    .isNumeric().withMessage('Expenses must be a numeric value.')
];

const warehouseRules = [
  body('warehouse_name')
    .trim()
    .notEmpty().withMessage('Warehouse name is required.')
    .isLength({ max: 150 }).withMessage('Warehouse name must be under 150 characters.'),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 255 }).withMessage('Location must be under 255 characters.'),
  body('capacity')
    .optional()
    .isInt({ min: 0 }).withMessage('Capacity must be a non-negative integer.')
];

const inventoryRules = [
  body('warehouse_id')
    .notEmpty().withMessage('Warehouse ID is required.')
    .isInt().withMessage('Warehouse ID must be an integer.'),
  body('product_name')
    .trim()
    .notEmpty().withMessage('Product name is required.')
    .isLength({ max: 150 }).withMessage('Product name must be under 150 characters.'),
  body('quantity')
    .optional()
    .isInt({ min: 0 }).withMessage('Quantity must be a non-negative integer.'),
  body('stock_status')
    .optional()
    .trim()
    .isIn(['In Stock', 'Low Stock', 'Critical', 'Out of Stock'])
    .withMessage('Invalid stock status.')
];

const cloudResourceRules = [
  body('resource_name')
    .trim()
    .notEmpty().withMessage('Resource name is required.')
    .isLength({ max: 150 }).withMessage('Resource name must be under 150 characters.'),
  body('resource_type')
    .trim()
    .notEmpty().withMessage('Resource type is required.')
    .isLength({ max: 100 }).withMessage('Resource type must be under 100 characters.'),
  body('provider')
    .trim()
    .notEmpty().withMessage('Provider is required.')
    .isLength({ max: 100 }).withMessage('Provider must be under 100 characters.'),
  body('status')
    .trim()
    .notEmpty().withMessage('Status is required.')
    .isLength({ max: 50 }).withMessage('Status must be under 50 characters.')
];

const migrationProjectRules = [
  body('project_name')
    .trim()
    .notEmpty().withMessage('Project name is required.')
    .isLength({ max: 150 }).withMessage('Project name must be under 150 characters.'),
  body('source_system')
    .trim()
    .notEmpty().withMessage('Source system is required.')
    .isLength({ max: 100 }).withMessage('Source system must be under 100 characters.'),
  body('target_cloud')
    .trim()
    .notEmpty().withMessage('Target cloud is required.')
    .isLength({ max: 100 }).withMessage('Target cloud must be under 100 characters.'),
  body('progress_percentage')
    .optional()
    .isInt({ min: 0, max: 100 }).withMessage('Progress percentage must be an integer between 0 and 100.'),
  body('status')
    .trim()
    .notEmpty().withMessage('Status is required.')
    .isLength({ max: 50 }).withMessage('Status must be under 50 characters.')
];

const networkDeviceRules = [
  body('device_name')
    .trim()
    .notEmpty().withMessage('Device name is required.')
    .isLength({ max: 100 }).withMessage('Device name must be under 100 characters.'),
  body('ip_address')
    .trim()
    .notEmpty().withMessage('IP Address is required.')
    .isIP().withMessage('Please provide a valid IP address.'),
  body('device_type')
    .trim()
    .notEmpty().withMessage('Device type is required.')
    .isLength({ max: 50 }).withMessage('Device type must be under 50 characters.'),
  body('status')
    .trim()
    .notEmpty().withMessage('Status is required.')
    .isLength({ max: 50 }).withMessage('Status must be under 50 characters.')
];

module.exports = {
  validate,
  registerRules,
  loginRules,
  customerRules,
  erpRecordRules,
  warehouseRules,
  inventoryRules,
  cloudResourceRules,
  migrationProjectRules,
  networkDeviceRules
};
