import React, { useEffect, useState } from 'react';
import { getOrganizationTree } from '../services/employeeService';
import { OrgTreeNode } from '../types';
import { Building2, ChevronDown, ChevronRight, User, Crown, Shield, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const OrgTreeNodeComponent: React.FC<{ node: OrgTreeNode; level: number }> = ({ node, level }) => {
  const [expanded, setExpanded] = useState(true);

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'super_admin': return <Crown className="h-4 w-4 text-purple-600" />;
      case 'hr_manager': return <Shield className="h-4 w-4 text-blue-600" />;
      default: return <UserCheck className="h-4 w-4 text-gray-500" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'super_admin': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'hr_manager': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="ml-2">
      <div className="flex items-center p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl cursor-pointer transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-600"
        onClick={() => setExpanded(!expanded)}>
        {node.children.length > 0 && (
          expanded ? <ChevronDown className="h-4 w-4 text-gray-400 mr-2" /> : <ChevronRight className="h-4 w-4 text-gray-400 mr-2" />
        )}
        {node.profileImage ? (
          <img src={`http://localhost:5000${node.profileImage}`} alt="" className="h-10 w-10 rounded-full object-cover border-2 border-blue-200" />
        ) : (
          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
            <span className="text-white font-bold text-sm">{node.name.charAt(0)}</span>
          </div>
        )}
        <div className="ml-3 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{node.name}</p>
            {getRoleIcon(node.role)}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">{node.designation} &bull; {node.department}</p>
        </div>
        <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getRoleColor(node.role)}`}>
          {node.role.replace('_', ' ')}
        </span>
      </div>
      {expanded && node.children.length > 0 && (
        <div className="border-l-2 border-blue-200 dark:border-blue-800 ml-6 mt-1 pl-2">
          {node.children.map(child => (
            <OrgTreeNodeComponent key={child._id} node={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

const Organization: React.FC = () => {
  const [tree, setTree] = useState<OrgTreeNode[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTree();
  }, []);

  const fetchTree = async () => {
    try {
      const data = await getOrganizationTree();
      setTree(data);
    } catch (error) {
      toast.error('Failed to load organization tree');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
        <Building2 className="h-6 w-6 mr-2 text-blue-600" />
        Organization Hierarchy
      </h1>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : tree.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No organization data found</div>
        ) : (
          <div className="space-y-2">
            {tree.map(node => <OrgTreeNodeComponent key={node._id} node={node} level={0} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default Organization;
