const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { getOrganizationTree } = require('../controllers/employeeController');

router.get('/tree', auth, getOrganizationTree);

module.exports = router;
