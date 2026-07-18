const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Employee = require('../models/Employee');

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const employee = await Employee.findOne({ email, isDeleted: false });
    if (!employee) return res.status(401).json({ message: 'Invalid credentials' });
    const isMatch = await bcrypt.compare(password, employee.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: employee._id, role: employee.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
    res.json({
      token,
      user: {
        id: employee._id, name: employee.name, email: employee.email,
        role: employee.role, employeeId: employee.employeeId, profileImage: employee.profileImage
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const logout = async (req, res) => {
  res.json({ message: 'Logged out successfully' });
};

const getMe = async (req, res) => {
  try {
    const employee = await Employee.findById(req.user.id)
      .select('-password')
      .populate('reportingManager', 'name employeeId designation');
    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { login, logout, getMe };
