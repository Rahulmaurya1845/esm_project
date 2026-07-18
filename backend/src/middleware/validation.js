const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

const loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors
];

const employeeValidation = [
  body('employeeId').notEmpty().withMessage('Employee ID is required'),
  body('name').notEmpty().withMessage('Name is required').trim(),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('phone').matches(/^[0-9+\-\s()]{10,20}$/).withMessage('Please provide a valid phone number'),
  body('department').notEmpty().withMessage('Department is required'),
  body('designation').notEmpty().withMessage('Designation is required'),
  body('salary').isFloat({ min: 0 }).withMessage('Salary must be a positive number'),
  body('joiningDate').isISO8601().withMessage('Please provide a valid joining date'),
  body('role').isIn(['super_admin', 'hr_manager', 'employee']).withMessage('Invalid role'),
  handleValidationErrors
];

const updateEmployeeValidation = [
  body('email').optional().isEmail().withMessage('Please provide a valid email'),
  body('phone').optional().matches(/^[0-9+\-\s()]{10,20}$/).withMessage('Please provide a valid phone number'),
  body('salary').optional().isFloat({ min: 0 }).withMessage('Salary must be a positive number'),
  handleValidationErrors
];

module.exports = { loginValidation, employeeValidation, updateEmployeeValidation };
