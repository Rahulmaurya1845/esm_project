const bcrypt = require('bcryptjs');
const Employee = require('../models/Employee');
const { ROLES, EMPLOYEE_STATUS } = require('../config/constants');
const { canManageRole, checkCircularReporting, buildOrgTree } = require('../utils/helpers');
const path = require('path');

const getEmployees = async (req, res) => {
  try {
    const { search, department, role, status, sortBy = 'createdAt', sortOrder = 'desc', page = 1, limit = 10 } = req.query;
    let query = { isDeleted: false };
    if (req.user.role === ROLES.EMPLOYEE) return res.status(403).json({ message: 'Access denied' });
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } }
      ];
    }
    if (department) query.department = department;
    if (role) query.role = role;
    if (status) query.status = status;
    const sort = {}; sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const employees = await Employee.find(query).select('-password')
      .populate('reportingManager', 'name employeeId designation')
      .sort(sort).skip(skip).limit(parseInt(limit));
    const total = await Employee.countDocuments(query);
    res.json({ employees, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const getEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id).select('-password').populate('reportingManager', 'name employeeId designation');
    if (!employee || employee.isDeleted) return res.status(404).json({ message: 'Employee not found' });
    if (req.user.role === ROLES.EMPLOYEE && req.user._id.toString() !== req.params.id) return res.status(403).json({ message: 'Access denied' });
    res.json(employee);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const createEmployee = async (req, res) => {
  try {
    const { employeeId, name, email, phone, password, department, designation, salary, joiningDate, status, role, reportingManager, address, emergencyContact, bloodGroup } = req.body;
    const existing = await Employee.findOne({ $or: [{ email }, { employeeId }] });
    if (existing) return res.status(400).json({ message: 'Employee with this email or ID already exists' });
    if (role === ROLES.SUPER_ADMIN && req.user.role !== ROLES.SUPER_ADMIN) return res.status(403).json({ message: 'Only Super Admin can create Super Admin' });
    if (!canManageRole(req.user.role, role)) return res.status(403).json({ message: 'Cannot assign this role' });
    if (reportingManager) {
      const isCircular = await checkCircularReporting(null, reportingManager, Employee);
      if (isCircular) return res.status(400).json({ message: 'Circular reporting detected' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const employee = await Employee.create({
      employeeId, name, email, phone, password: hashedPassword, department, designation,
      salary, joiningDate, status: status || EMPLOYEE_STATUS.ACTIVE, role: role || ROLES.EMPLOYEE,
      reportingManager: reportingManager || null, address, emergencyContact, bloodGroup,
      profileImage: req.file ? `/uploads/${req.file.filename}` : null
    });
    res.status(201).json({
      message: 'Employee created successfully',
      employee: await Employee.findById(employee._id).select('-password').populate('reportingManager', 'name employeeId designation')
    });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const updateEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee || employee.isDeleted) return res.status(404).json({ message: 'Employee not found' });
    if (req.user.role === ROLES.EMPLOYEE) {
      if (req.user._id.toString() !== req.params.id) return res.status(403).json({ message: 'Access denied' });
      const allowedFields = ['name', 'phone', 'profileImage', 'address', 'emergencyContact'];
      Object.keys(req.body).forEach(key => { if (!allowedFields.includes(key)) delete req.body[key]; });
    }
    if (req.user.role === ROLES.HR_MANAGER && employee.role === ROLES.SUPER_ADMIN) return res.status(403).json({ message: 'Cannot update Super Admin' });
    if (req.body.role) {
      if (req.body.role === ROLES.SUPER_ADMIN && req.user.role !== ROLES.SUPER_ADMIN) return res.status(403).json({ message: 'Only Super Admin can assign Super Admin role' });
      if (!canManageRole(req.user.role, req.body.role)) return res.status(403).json({ message: 'Cannot assign this role' });
    }
    if (req.body.reportingManager) {
      const isCircular = await checkCircularReporting(req.params.id, req.body.reportingManager, Employee);
      if (isCircular) return res.status(400).json({ message: 'Circular reporting detected' });
    }
    Object.keys(req.body).forEach(key => { if (key !== 'password') employee[key] = req.body[key]; });
    if (req.file) employee.profileImage = `/uploads/${req.file.filename}`;
    await employee.save();
    res.json({
      message: 'Employee updated successfully',
      employee: await Employee.findById(employee._id).select('-password').populate('reportingManager', 'name employeeId designation')
    });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee || employee.isDeleted) return res.status(404).json({ message: 'Employee not found' });
    if (req.user.role !== ROLES.SUPER_ADMIN) return res.status(403).json({ message: 'Only Super Admin can delete employees' });
    if (req.user._id.toString() === req.params.id) return res.status(400).json({ message: 'Cannot delete yourself' });
    employee.isDeleted = true; employee.deletedAt = new Date(); await employee.save();
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const getDashboardStats = async (req, res) => {
  try {
    const totalEmployees = await Employee.countDocuments({ isDeleted: false });
    const activeEmployees = await Employee.countDocuments({ isDeleted: false, status: EMPLOYEE_STATUS.ACTIVE });
    const inactiveEmployees = await Employee.countDocuments({ isDeleted: false, status: EMPLOYEE_STATUS.INACTIVE });
    const onLeaveEmployees = await Employee.countDocuments({ isDeleted: false, status: EMPLOYEE_STATUS.ON_LEAVE });
    const departments = await Employee.distinct('department', { isDeleted: false });
    const departmentCount = departments.length;
    const departmentStats = await Employee.aggregate([{ $match: { isDeleted: false } }, { $group: { _id: '$department', count: { $sum: 1 } } }]);
    const joiningTrend = await Employee.aggregate([{ $match: { isDeleted: false } }, { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$joiningDate' } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }, { $limit: 12 }]);
    const roleStats = await Employee.aggregate([{ $match: { isDeleted: false } }, { $group: { _id: '$role', count: { $sum: 1 } } }]);
    res.json({ totalEmployees, activeEmployees, inactiveEmployees, onLeaveEmployees, departmentCount, departmentStats, joiningTrend, roleStats });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const getOrganizationTree = async (req, res) => {
  try { const tree = await buildOrgTree(Employee); res.json(tree); }
  catch (error) { res.status(500).json({ message: error.message }); }
};

const getReportees = async (req, res) => {
  try {
    const reportees = await Employee.find({ reportingManager: req.params.id, isDeleted: false }).select('-password');
    res.json(reportees);
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const updateManager = async (req, res) => {
  try {
    const { managerId } = req.body;
    const employee = await Employee.findById(req.params.id);
    if (!employee || employee.isDeleted) return res.status(404).json({ message: 'Employee not found' });
    if (managerId) {
      const isCircular = await checkCircularReporting(req.params.id, managerId, Employee);
      if (isCircular) return res.status(400).json({ message: 'Circular reporting detected' });
    }
    employee.reportingManager = managerId || null; await employee.save();
    res.json({ message: 'Manager updated successfully', employee: await Employee.findById(employee._id).select('-password').populate('reportingManager', 'name employeeId designation') });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

const importEmployees = async (req, res) => {
  try {
    const csv = require('csv-parser');
    const fs = require('fs');
    const results = []; const errors = [];
    if (!req.file) return res.status(400).json({ message: 'Please upload a CSV file' });
    fs.createReadStream(req.file.path).pipe(csv()).on('data', (data) => results.push(data)).on('end', async () => {
      for (const row of results) {
        try {
          const existing = await Employee.findOne({ $or: [{ email: row.email }, { employeeId: row.employeeId }] });
          if (existing) { errors.push({ row, error: 'Employee already exists' }); continue; }
          const hashedPassword = await bcrypt.hash(row.password || 'password123', 10);
          await Employee.create({
            employeeId: row.employeeId, name: row.name, email: row.email, phone: row.phone,
            password: hashedPassword, department: row.department, designation: row.designation,
            salary: parseFloat(row.salary), joiningDate: new Date(row.joiningDate),
            status: row.status || EMPLOYEE_STATUS.ACTIVE, role: row.role || ROLES.EMPLOYEE
          });
        } catch (err) { errors.push({ row, error: err.message }); }
      }
      fs.unlinkSync(req.file.path);
      res.json({ message: 'Import completed', imported: results.length - errors.length, errors });
    });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

module.exports = {
  getEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployee,
  getDashboardStats, getOrganizationTree, getReportees, updateManager, importEmployees
};
