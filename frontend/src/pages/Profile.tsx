import React, { useEffect, useState } from 'react';
import { getMe } from '../services/authService';
import { updateEmployee } from '../services/employeeService';
import { Employee } from '../types';
import { UserCircle, Mail, Phone, Briefcase, DollarSign, Calendar, MapPin, Droplet, AlertCircle, Edit3, Camera } from 'lucide-react';
import toast from 'react-hot-toast';

const Profile: React.FC = () => {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ name: '', phone: '', address: '', emergencyContact: '' });
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await getMe();
      setEmployee(data);
      setEditData({ name: data.name, phone: data.phone, address: data.address || '', emergencyContact: data.emergencyContact || '' });
      if (data.profileImage) setImagePreview(`http://localhost:5000${data.profileImage}`);
    } catch (error) {
      toast.error('Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleUpdate = async () => {
    try {
      const formData = new FormData();
      formData.append('name', editData.name);
      formData.append('phone', editData.phone);
      formData.append('address', editData.address);
      formData.append('emergencyContact', editData.emergencyContact);
      if (profileImage) formData.append('profileImage', profileImage);
      await updateEmployee(employee!._id, formData);
      toast.success('Profile updated successfully');
      setIsEditing(false);
      fetchProfile();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  if (isLoading) return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
  if (!employee) return <div className="flex justify-center p-8 text-gray-900 dark:text-white">Profile not found</div>;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Profile</h1>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-blue-500 to-purple-500"></div>

        <div className="px-8 pb-8">
          <div className="relative -mt-16 mb-6 flex justify-center">
            <div className="relative">
              {imagePreview ? (
                <img src={imagePreview} alt="" className="h-32 w-32 rounded-full object-cover border-4 border-white shadow-xl" />
              ) : (
                <div className="h-32 w-32 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center border-4 border-white shadow-xl">
                  <span className="text-white font-bold text-3xl">{employee.name.charAt(0)}</span>
                </div>
              )}
            </div>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{employee.name}</h2>
            <p className="text-gray-500 dark:text-gray-400">{employee.designation}</p>
            <span className={`mt-2 inline-flex px-3 py-1 text-xs font-semibold rounded-full border ${employee.status === 'active' ? 'bg-green-100 text-green-800 border-green-200' : employee.status === 'inactive' ? 'bg-red-100 text-red-800 border-red-200' : 'bg-yellow-100 text-yellow-800 border-yellow-200'}`}>
              {employee.status.replace('_', ' ')}
            </span>
          </div>

          {isEditing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Profile Photo</label>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center px-4 py-2 bg-blue-50 text-blue-700 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors">
                    <Camera className="h-4 w-4 mr-2" /> Change Photo
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                  <input type="text" value={editData.name} onChange={(e) => setEditData(prev => ({ ...prev, name: e.target.value }))}
                    className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-4 py-2 border focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                  <input type="tel" value={editData.phone} onChange={(e) => setEditData(prev => ({ ...prev, phone: e.target.value }))}
                    className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-4 py-2 border focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
                  <textarea value={editData.address} onChange={(e) => setEditData(prev => ({ ...prev, address: e.target.value }))} rows={3}
                    className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-4 py-2 border focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Emergency Contact</label>
                  <input type="tel" value={editData.emergencyContact} onChange={(e) => setEditData(prev => ({ ...prev, emergencyContact: e.target.value }))}
                    className="block w-full rounded-xl border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-4 py-2 border focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div className="flex space-x-3 pt-4">
                <button onClick={handleUpdate} className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 shadow-lg transition-all">Save Changes</button>
                <button onClick={() => setIsEditing(false)} className="px-6 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <Mail className="h-5 w-5 text-blue-500 mr-3" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Email</p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{employee.email}</p>
                </div>
              </div>
              <div className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <Phone className="h-5 w-5 text-blue-500 mr-3" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Phone</p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{employee.phone}</p>
                </div>
              </div>
              <div className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <Briefcase className="h-5 w-5 text-blue-500 mr-3" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Department</p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{employee.department}</p>
                </div>
              </div>
              <div className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <DollarSign className="h-5 w-5 text-blue-500 mr-3" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Salary</p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">Rs {employee.salary.toLocaleString('en-IN')}</p>
                </div>
              </div>
              <div className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <Calendar className="h-5 w-5 text-blue-500 mr-3" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Joining Date</p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{new Date(employee.joiningDate).toLocaleDateString('en-IN')}</p>
                </div>
              </div>
              <div className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <Droplet className="h-5 w-5 text-blue-500 mr-3" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Blood Group</p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{employee.bloodGroup || 'Not specified'}</p>
                </div>
              </div>
              {employee.address && (
                <div className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-xl md:col-span-2">
                  <MapPin className="h-5 w-5 text-blue-500 mr-3" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Address</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{employee.address}</p>
                  </div>
                </div>
              )}
              {employee.reportingManager && (
                <div className="flex items-center p-4 bg-gray-50 dark:bg-gray-700 rounded-xl md:col-span-2">
                  <UserCircle className="h-5 w-5 text-blue-500 mr-3" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Reporting Manager</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{employee.reportingManager.name} ({employee.reportingManager.designation})</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        {!isEditing && (
          <div className="px-8 py-4 bg-gray-50 dark:bg-gray-700 border-t border-gray-200 dark:border-gray-600">
            <button onClick={() => setIsEditing(true)} className="flex items-center text-blue-600 hover:text-blue-700 font-medium transition-colors">
              <Edit3 className="h-4 w-4 mr-2" /> Edit Profile
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
