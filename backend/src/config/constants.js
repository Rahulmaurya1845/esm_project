const ROLES = {
  SUPER_ADMIN: 'super_admin',
  HR_MANAGER: 'hr_manager',
  EMPLOYEE: 'employee'
};

const ROLE_HIERARCHY = {
  [ROLES.SUPER_ADMIN]: 3,
  [ROLES.HR_MANAGER]: 2,
  [ROLES.EMPLOYEE]: 1
};

const EMPLOYEE_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  ON_LEAVE: 'on_leave'
};

module.exports = { ROLES, ROLE_HIERARCHY, EMPLOYEE_STATUS };
