import React, { useState } from 'react';
import { User, Role } from '../types';
import { backend } from '../services/mockBackend';
import { Download, UserCog, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from './ui/Card';
import Button from './ui/Button';
import Badge from './ui/Badge';

interface Props {
  user: User;
}

const AdminPanel: React.FC<Props> = ({ user }) => {
  const [users, setUsers] = useState<User[]>(backend.getUsers(user));

  const handleRoleChange = (targetId: string, newRole: Role) => {
    try {
      backend.updateUserRole(user, targetId, newRole);
      setUsers([...backend.getUsers(user)]);
      toast.success("Role updated successfully");
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleBackup = () => {
    try {
      const data = backend.backupData(user);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success("System Backup Generated");
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
         <div>
           <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center">
             <Shield className="w-7 h-7 mr-3 text-indigo-600 dark:text-indigo-400" /> Administration
           </h2>
           <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">System configuration and RBAC management.</p>
         </div>
         <Button onClick={handleBackup} variant="secondary">
           <Download className="w-4 h-4 mr-2" /> Backup Database
         </Button>
       </div>

       <Card noPadding>
         <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 flex items-center">
           <UserCog className="w-5 h-5 mr-2 text-indigo-600" />
           <h3 className="font-bold text-slate-800 dark:text-white">Role Management</h3>
         </div>
         <div className="overflow-x-auto">
           <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
             <thead className="bg-slate-50 dark:bg-slate-800/50">
               <tr>
                 <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">User Identity</th>
                 <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Department</th>
                 <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Security Clearance</th>
                 <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Assigned Role</th>
               </tr>
             </thead>
             <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-700">
               {users.map(u => (
                 <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                   <td className="px-6 py-4 whitespace-nowrap">
                     <span className="font-medium text-slate-900 dark:text-white">{u.username}</span>
                   </td>
                   <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                     {u.department}
                   </td>
                   <td className="px-6 py-4 whitespace-nowrap">
                     <Badge variant="indigo">Level {u.clearance}</Badge>
                   </td>
                   <td className="px-6 py-4 whitespace-nowrap">
                     <select 
                       value={u.role} 
                       onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                       className="block w-full max-w-[140px] pl-3 pr-10 py-1.5 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                       disabled={u.id === user.id} 
                     >
                       {Object.values(Role).map(r => <option key={r} value={r}>{r}</option>)}
                     </select>
                   </td>
                 </tr>
               ))}
             </tbody>
           </table>
         </div>
       </Card>
    </div>
  );
};

export default AdminPanel;