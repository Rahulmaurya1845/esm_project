const { ROLE_HIERARCHY } = require('../config/constants');

const canManageRole = (managerRole, targetRole) => {
  return ROLE_HIERARCHY[managerRole] > ROLE_HIERARCHY[targetRole];
};

const checkCircularReporting = async (employeeId, newManagerId, Employee) => {
  if (!newManagerId) return false;
  if (employeeId && employeeId.toString() === newManagerId.toString()) return true;
  let currentManager = await Employee.findById(newManagerId);
  const visited = new Set();
  while (currentManager && currentManager.reportingManager) {
    if (visited.has(currentManager._id.toString())) return true;
    visited.add(currentManager._id.toString());
    if (currentManager.reportingManager.toString() === (employeeId ? employeeId.toString() : '')) return true;
    currentManager = await Employee.findById(currentManager.reportingManager);
  }
  return false;
};

const buildOrgTree = async (Employee) => {
  const employees = await Employee.find({ isDeleted: false })
    .select('name employeeId designation role reportingManager profileImage department')
    .lean();
  const employeeMap = {};
  employees.forEach(emp => {
    employeeMap[emp._id.toString()] = { ...emp, children: [] };
  });
  const roots = [];
  employees.forEach(emp => {
    if (emp.reportingManager && employeeMap[emp.reportingManager.toString()]) {
      employeeMap[emp.reportingManager.toString()].children.push(employeeMap[emp._id.toString()]);
    } else {
      roots.push(employeeMap[emp._id.toString()]);
    }
  });
  return roots;
};

module.exports = { canManageRole, checkCircularReporting, buildOrgTree };
