import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { createEmployee, updateEmployee, getEmployee, getEmployees } from '../services/employeeService';
import { Employee } from '../types';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Upload, User, Mail, Phone, Briefcase, DollarSign, Calendar, MapPin, Droplet, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const EmployeeForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEdit = !!id;
  const isSuperAdmin = user?.role === 'super_admin';

  const [formData, setFormData] = useState({
    employeeId: '', name: '', email: '', phone: '', password: '',
    department: '', designation: '', salary: '', joiningDate: '',
    status: 'active', role: 'employee', reportingManager: '',
    address: '', emergencyContact: '', bloodGroup: ''
  });
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [managers, setManagers] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchEmployee = useCallback(async () => {
    try {
      const data = await getEmployee(id!);
      setFormData({
        employeeId: data.employeeId, name: data.name, email: data.email,
        phone: data.phone, password: '', department: data.department,
        designation: data.designation, salary: data.salary.toString(),
        joiningDate: data.joiningDate.split('T')[0], status: data.status,
        role: data.role, reportingManager: data.reportingManager?._id || '',
        address: data.address || '', emergencyContact: data.emergencyContact || '',
        bloodGroup: data.bloodGroup || ''
      });
      if (data.profileImage) setImagePreview(`http://localhost:5000${data.profileImage}`);
    } catch (error) {
      toast.error('Failed to load employee');
      navigate('/employees');
    }
  }, [id, navigate]);

  const fetchManagers = useCallback(async () => {
    try {
      const data = await getEmployees({ limit: 1000 });
      setManagers(data.employees.filter((e: Employee) => e._id !== id));
    } catch (error) { console.error('Failed to load managers'); }
  }, [id]);

  useEffect(() => {
    if (isEdit) fetchEmployee();
    fetchManagers();
  }, [fetchEmployee, fetchManagers, isEdit]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const submitData = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) submitData.append(key, value);
    });
    if (profileImage) submitData.append('profileImage', profileImage);
    try {
      if (isEdit) {
        await updateEmployee(id!, submitData);
        toast.success('Employee updated successfully');
      } else {
        await createEmployee(submitData);
        toast.success('Employee created successfully');
      }
      navigate('/employees');
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || 'Operation failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center">
        <button onClick={() => navigate('/employees')} className="mr-4 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
          <ArrowLeft className="h-5 w-5 text-gray-600 dark:text-gray-300" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{isEdit ? 'Edit Employee' : 'Add New Employee'}</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-700 p-8 flex flex-col items-center">
          <div className="relative">
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" className="h-32 w-32 rounded-full object-cover border-4 border-white shadow-xl" />
            ) : (
              <div className="h-32 w-32 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center border-4 border-white shadow-xl">
                <User className="h-16 w-16 text-white" />
              </div>
            )}
            <label className="absolute bottom-0 right-0 bg-white dark:bg-gray-600 p-2 rounded-full shadow-lg cursor-pointer hover:bg-gray-50 transition-colors">
              <Upload className="h-5 w-5 text-blue-600" />
              <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            </label>
          </div>
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">Click camera icon to upload photo</p>
        </div>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <Briefcase className="h-4 w-4 mr-2 text-blue-500" /> Employee ID *
              </label>
              <input type="text" name="employeeId" required value={formData.employeeId} onChange={handleChange}
                className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent px-4 py-3 border" />
            </div>
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <User className="h-4 w-4 mr-2 text-blue-500" /> Full Name *
              </label>
              <input type="text" name="name" required value={formData.name} onChange={handleChange}
                className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent px-4 py-3 border" />
            </div>
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <Mail className="h-4 w-4 mr-2 text-blue-500" /> Email *
              </label>
              <input type="email" name="email" required value={formData.email} onChange={handleChange}
                className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent px-4 py-3 border" />
            </div>
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <Phone className="h-4 w-4 mr-2 text-blue-500" /> Phone *
              </label>
              <input type="tel" name="phone" required value={formData.phone} onChange={handleChange}
                className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent px-4 py-3 border" />
            </div>
            {!isEdit && (
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password *</label>
                <input type="password" name="password" required={!isEdit} value={formData.password} onChange={handleChange}
                  className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent px-4 py-3 border" />
              </div>
            )}
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <Briefcase className="h-4 w-4 mr-2 text-blue-500" /> Department *
              </label>
              <input type="text" name="department" required value={formData.department} onChange={handleChange}
                className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent px-4 py-3 border" />
            </div>
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <Briefcase className="h-4 w-4 mr-2 text-blue-500" /> Designation *
              </label>
              <input type="text" name="designation" required value={formData.designation} onChange={handleChange}
                className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent px-4 py-3 border" />
            </div>
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <DollarSign className="h-4 w-4 mr-2 text-blue-500" /> Salary (Rs) *
              </label>
              <input type="number" name="salary" required min="0" value={formData.salary} onChange={handleChange}
                className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent px-4 py-3 border" />
            </div>
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <Calendar className="h-4 w-4 mr-2 text-blue-500" /> Joining Date *
              </label>
              <input type="date" name="joiningDate" required value={formData.joiningDate} onChange={handleChange}
                className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent px-4 py-3 border" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
              <select name="status" value={formData.status} onChange={handleChange}
                className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent px-4 py-3 border">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="on_leave">On Leave</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
              <select name="role" value={formData.role} onChange={handleChange} disabled={!isSuperAdmin}
                className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent px-4 py-3 border disabled:opacity-50">
                <option value="employee">Employee</option>
                <option value="hr_manager">HR Manager</option>
                {isSuperAdmin && <option value="super_admin">Super Admin</option>}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Reporting Manager</label>
              <select name="reportingManager" value={formData.reportingManager} onChange={handleChange}
                className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent px-4 py-3 border">
                <option value="">None</option>
                {managers.map(m => (
                  <option key={m._id} value={m._id}>{m.name} ({m.designation})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <MapPin className="h-4 w-4 mr-2 text-blue-500" /> Address
              </label>
              <textarea name="address" value={formData.address} onChange={handleChange} rows={3}
                className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent px-4 py-3 border" />
            </div>
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <AlertCircle className="h-4 w-4 mr-2 text-blue-500" /> Emergency Contact
              </label>
              <input type="tel" name="emergencyContact" value={formData.emergencyContact} onChange={handleChange}
                className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent px-4 py-3 border" />
            </div>
            <div>
              <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <Droplet className="h-4 w-4 mr-2 text-blue-500" /> Blood Group
              </label>
              <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange}
                className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent px-4 py-3 border">
                <option value="">Select</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-700">
            <button type="button" onClick={() => navigate('/employees')}
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={isLoading}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl text-sm font-medium hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 shadow-lg transition-all">
              {isLoading ? 'Saving...' : isEdit ? 'Update Employee' : 'Create Employee'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EmployeeForm;
