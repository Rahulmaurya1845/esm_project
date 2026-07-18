import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Users, UserCircle, Building2 } from 'lucide-react';

interface SidebarProps { open: boolean; }

const Sidebar: React.FC<SidebarProps> = ({ open }) => {
  const { user } = useAuth();
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard', roles: ['super_admin', 'hr_manager', 'employee'] },
    { path: '/employees', icon: Users, label: 'Employees', roles: ['super_admin', 'hr_manager'] },
    { path: '/organization', icon: Building2, label: 'Organization', roles: ['super_admin', 'hr_manager', 'employee'] },
    { path: '/profile', icon: UserCircle, label: 'My Profile', roles: ['super_admin', 'hr_manager', 'employee'] },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(user?.role || ''));

  return (
    <aside className={`${open ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 pt-16 lg:pt-0 border-r border-gray-200 dark:border-gray-700`}>
      <div className="h-full flex flex-col">
        <div className="flex-1 flex flex-col overflow-y-auto py-4">
          <nav className="flex-1 px-3 space-y-1">
            {filteredItems.map((item) => (
              <Link key={item.path} to={item.path}
                className={`${isActive(item.path) ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'} group flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200`}>
                <item.icon className={`mr-3 h-5 w-5 ${isActive(item.path) ? 'text-white' : 'text-gray-400 group-hover:text-gray-500'}`} />
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-700 rounded-xl p-4">
              <p className="text-xs font-medium text-blue-700 dark:text-blue-300">BharatHR v1.0</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Premium EMS Solution</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
