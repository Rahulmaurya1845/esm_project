const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const Employee = require('./models/Employee');
const { ROLES, EMPLOYEE_STATUS } = require('./config/constants');

dotenv.config();
const connectDB = require('./config/db');

const seedData = async () => {
  try {
    await connectDB();
    await Employee.deleteMany({});
    const hashedPassword = await bcrypt.hash('admin123', 10);

    // Super Admin - Indian Name
    const superAdmin = await Employee.create({
      employeeId: 'EMP001', name: 'Rajesh Sharma', email: 'rajesh.sharma@ems.com',
      phone: '+91-98765-43210', password: hashedPassword, department: 'Management',
      designation: 'Chief Executive Officer', salary: 2500000, joiningDate: new Date('2018-01-15'),
      status: EMPLOYEE_STATUS.ACTIVE, role: ROLES.SUPER_ADMIN, reportingManager: null,
      address: '42, Green Park, New Delhi', emergencyContact: '+91-98765-43211', bloodGroup: 'O+'
    });

    // HR Manager - Indian Name
    const hrManager = await Employee.create({
      employeeId: 'EMP002', name: 'Priya Patel', email: 'priya.patel@ems.com',
      phone: '+91-87654-32109', password: hashedPassword, department: 'Human Resources',
      designation: 'HR Manager', salary: 1200000, joiningDate: new Date('2019-03-10'),
      status: EMPLOYEE_STATUS.ACTIVE, role: ROLES.HR_MANAGER, reportingManager: superAdmin._id,
      address: '15, Vasant Vihar, Mumbai', emergencyContact: '+91-87654-32108', bloodGroup: 'A+'
    });

    // Employees - All Indian Names
    const employees = [
      { employeeId: 'EMP003', name: 'Amit Kumar', email: 'amit.kumar@ems.com', phone: '+91-76543-21098',
        password: hashedPassword, department: 'Engineering', designation: 'Senior Software Engineer',
        salary: 950000, joiningDate: new Date('2020-06-20'), status: EMPLOYEE_STATUS.ACTIVE, role: ROLES.EMPLOYEE,
        reportingManager: superAdmin._id, address: '78, Koramangala, Bangalore', emergencyContact: '+91-76543-21097', bloodGroup: 'B+' },
      { employeeId: 'EMP004', name: 'Sneha Gupta', email: 'sneha.gupta@ems.com', phone: '+91-65432-10987',
        password: hashedPassword, department: 'Engineering', designation: 'Frontend Developer',
        salary: 750000, joiningDate: new Date('2021-01-15'), status: EMPLOYEE_STATUS.ACTIVE, role: ROLES.EMPLOYEE,
        reportingManager: null, address: '23, HSR Layout, Bangalore', emergencyContact: '+91-65432-10986', bloodGroup: 'AB+' },
      { employeeId: 'EMP005', name: 'Vikram Singh', email: 'vikram.singh@ems.com', phone: '+91-54321-09876',
        password: hashedPassword, department: 'Marketing', designation: 'Marketing Lead',
        salary: 850000, joiningDate: new Date('2020-09-01'), status: EMPLOYEE_STATUS.ACTIVE, role: ROLES.EMPLOYEE,
        reportingManager: superAdmin._id, address: '56, Jubilee Hills, Hyderabad', emergencyContact: '+91-54321-09875', bloodGroup: 'O-' },
      { employeeId: 'EMP006', name: 'Ananya Reddy', email: 'ananya.reddy@ems.com', phone: '+91-43210-98765',
        password: hashedPassword, department: 'Sales', designation: 'Sales Executive',
        salary: 650000, joiningDate: new Date('2021-03-15'), status: EMPLOYEE_STATUS.INACTIVE, role: ROLES.EMPLOYEE,
        reportingManager: superAdmin._id, address: '89, Banjara Hills, Hyderabad', emergencyContact: '+91-43210-98764', bloodGroup: 'A-' },
      { employeeId: 'EMP007', name: 'Rahul Verma', email: 'rahul.verma@ems.com', phone: '+91-32109-87654',
        password: hashedPassword, department: 'Finance', designation: 'Senior Accountant',
        salary: 800000, joiningDate: new Date('2021-07-01'), status: EMPLOYEE_STATUS.ACTIVE, role: ROLES.EMPLOYEE,
        reportingManager: hrManager._id, address: '34, Salt Lake, Kolkata', emergencyContact: '+91-32109-87653', bloodGroup: 'B-' },
      { employeeId: 'EMP008', name: 'Divya Iyer', email: 'divya.iyer@ems.com', phone: '+91-21098-76543',
        password: hashedPassword, department: 'Engineering', designation: 'Backend Developer',
        salary: 780000, joiningDate: new Date('2022-08-15'), status: EMPLOYEE_STATUS.ON_LEAVE, role: ROLES.EMPLOYEE,
        reportingManager: null, address: '67, T Nagar, Chennai', emergencyContact: '+91-21098-76542', bloodGroup: 'O+' },
      { employeeId: 'EMP009', name: 'Arjun Nair', email: 'arjun.nair@ems.com', phone: '+91-10987-65432',
        password: hashedPassword, department: 'Engineering', designation: 'DevOps Engineer',
        salary: 900000, joiningDate: new Date('2022-02-10'), status: EMPLOYEE_STATUS.ACTIVE, role: ROLES.EMPLOYEE,
        reportingManager: null, address: '12, Indiranagar, Bangalore', emergencyContact: '+91-10987-65431', bloodGroup: 'A+' },
      { employeeId: 'EMP010', name: 'Meera Joshi', email: 'meera.joshi@ems.com', phone: '+91-09876-54321',
        password: hashedPassword, department: 'Design', designation: 'UI/UX Designer',
        salary: 720000, joiningDate: new Date('2022-05-20'), status: EMPLOYEE_STATUS.ACTIVE, role: ROLES.EMPLOYEE,
        reportingManager: superAdmin._id, address: '45, Koregaon Park, Pune', emergencyContact: '+91-09876-54320', bloodGroup: 'AB-' },
      { employeeId: 'EMP011', name: 'Karthik Rao', email: 'karthik.rao@ems.com', phone: '+91-98760-12345',
        password: hashedPassword, department: 'Engineering', designation: 'Full Stack Developer',
        salary: 1100000, joiningDate: new Date('2021-11-01'), status: EMPLOYEE_STATUS.ACTIVE, role: ROLES.EMPLOYEE,
        reportingManager: null, address: '88, Gachibowli, Hyderabad', emergencyContact: '+91-98760-12344', bloodGroup: 'O+' },
      { employeeId: 'EMP012', name: 'Pooja Malhotra', email: 'pooja.malhotra@ems.com', phone: '+91-87651-23456',
        password: hashedPassword, department: 'Marketing', designation: 'Content Strategist',
        salary: 680000, joiningDate: new Date('2023-01-10'), status: EMPLOYEE_STATUS.ACTIVE, role: ROLES.EMPLOYEE,
        reportingManager: null, address: '19, Rajouri Garden, New Delhi', emergencyContact: '+91-87651-23455', bloodGroup: 'B+' }
    ];

    const createdEmployees = await Employee.insertMany(employees);

    // Set reporting managers
    await Employee.findByIdAndUpdate(createdEmployees[0]._id, { reportingManager: createdEmployees[3]._id });
    await Employee.findByIdAndUpdate(createdEmployees[5]._id, { reportingManager: createdEmployees[3]._id });
    await Employee.findByIdAndUpdate(createdEmployees[6]._id, { reportingManager: createdEmployees[3]._id });
    await Employee.findByIdAndUpdate(createdEmployees[7]._id, { reportingManager: createdEmployees[3]._id });
    await Employee.findByIdAndUpdate(createdEmployees[8]._id, { reportingManager: createdEmployees[0]._id });
    await Employee.findByIdAndUpdate(createdEmployees[9]._id, { reportingManager: createdEmployees[2]._id });

    console.log('Database seeded successfully!');
    console.log('\nDefault Login Credentials:');
    console.log('Super Admin: rajesh.sharma@ems.com / admin123');
    console.log('HR Manager: priya.patel@ems.com / admin123');
    console.log('Employee: amit.kumar@ems.com / admin123');
    process.exit();
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedData();
