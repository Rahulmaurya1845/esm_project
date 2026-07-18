const mongoose = require('mongoose');
const { ROLES, EMPLOYEE_STATUS } = require('../config/constants');

const employeeSchema = new mongoose.Schema({
  employeeId: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  department: { type: String, required: true },
  designation: { type: String, required: true },
  salary: { type: Number, required: true, min: 0 },
  joiningDate: { type: Date, required: true },
  status: { type: String, enum: Object.values(EMPLOYEE_STATUS), default: EMPLOYEE_STATUS.ACTIVE },
  role: { type: String, enum: Object.values(ROLES), default: ROLES.EMPLOYEE },
  reportingManager: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', default: null },
  profileImage: { type: String, default: null },
  address: { type: String, default: '' },
  emergencyContact: { type: String, default: '' },
  bloodGroup: { type: String, default: '' },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date, default: null }
}, { timestamps: true });

employeeSchema.index({ name: 'text', email: 'text', employeeId: 'text' });

module.exports = mongoose.model('Employee', employeeSchema);
