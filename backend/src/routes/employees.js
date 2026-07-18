const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { employeeValidation, updateEmployeeValidation } = require('../middleware/validation');
const { ROLES } = require('../config/constants');
const {
  getEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployee,
  getDashboardStats, getReportees, updateManager, importEmployees
} = require('../controllers/employeeController');

router.get('/stats/dashboard', auth, getDashboardStats);
router.get('/:id/reportees', auth, getReportees);
router.patch('/:id/manager', auth, authorize(ROLES.SUPER_ADMIN, ROLES.HR_MANAGER), updateManager);
router.post('/import', auth, authorize(ROLES.SUPER_ADMIN, ROLES.HR_MANAGER), upload.single('file'), importEmployees);

router.route('/')
  .get(auth, authorize(ROLES.SUPER_ADMIN, ROLES.HR_MANAGER), getEmployees)
  .post(auth, authorize(ROLES.SUPER_ADMIN, ROLES.HR_MANAGER), upload.single('profileImage'), employeeValidation, createEmployee);

router.route('/:id')
  .get(auth, getEmployee)
  .put(auth, upload.single('profileImage'), updateEmployeeValidation, updateEmployee)
  .delete(auth, authorize(ROLES.SUPER_ADMIN), deleteEmployee);

module.exports = router;
