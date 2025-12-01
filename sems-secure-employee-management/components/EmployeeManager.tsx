import React, { useState, useEffect } from 'react';
import { User, Employee, SystemContext } from '../types';
import { backend } from '../services/mockBackend';
import { Users, ShieldAlert, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import Card from './ui/Card';
import Badge from './ui/Badge';
import Button from './ui/Button';

interface Props {
  user: User;
  context: SystemContext;
}

const EmployeeManager: React.FC<Props> = ({ user, context }) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [visibleSalaries, setVisibleSalaries] = useState<Record<string, number | null>>({});

  useEffect(() => {
    try {
      const data = backend.getEmployees(user);
      setEmployees(data);
    } catch (e: any) {
      toast.error(e.message);
    }
  }, [user]);

  const toggleSalary = (empId: string) => {
    if (visibleSalaries[empId] !== undefined) {
      const newSalaries = {...visibleSalaries};
      delete newSalaries[empId];
      setVisibleSalaries(newSalaries);
      return;
    }

    const salary = backend.getEmployeeSalary(user, empId);
    if (salary !== null) {
      setVisibleSalaries({...visibleSalaries, [empId]: salary});
      toast.success("Decryption Successful");
    } else {
      toast.error("Access Denied: ABAC Policy");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center">
            <Users className="w-7 h-7 mr-3 text-indigo-600 dark:text-indigo-400" /> Employee Directory
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">HR records with ABAC field-level security.</p>
        </div>
      </div>

      <Card noPadding className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Employee</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Role & Position</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Salary (Confidential)</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-700">
              {employees.map(emp => (
                <tr key={emp.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                        {emp.fullName.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-bold text-slate-900 dark:text-white">{emp.fullName}</div>
                        <div className="text-xs text-slate-500">ID: {emp.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-slate-900 dark:text-slate-200">{emp.position}</div>
                    <div className="text-xs text-slate-500">{emp.department} Dept</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant="success">Active</Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {visibleSalaries[emp.id] !== undefined ? (
                      <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                        <span>${visibleSalaries[emp.id]?.toLocaleString()}</span>
                        <button onClick={() => toggleSalary(emp.id)} className="text-slate-400 hover:text-slate-600">
                          <EyeOff className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => toggleSalary(emp.id)}
                        className="flex items-center text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors group"
                      >
                        <ShieldAlert className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                        <span className="text-xs font-medium uppercase tracking-wide border-b border-transparent group-hover:border-indigo-600">View Data</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="flex items-start space-x-3 p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/30 rounded-lg text-sm text-amber-800 dark:text-amber-200">
        <ShieldAlert className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <div>
          <strong className="block mb-1">Attribute-Based Access Control (ABAC) Policy:</strong>
          <ul className="list-disc pl-4 space-y-1 text-xs opacity-90">
            <li><strong>Managers:</strong> Can only view salaries of <em>their own department</em> during <em>working hours</em>.</li>
            <li><strong>HR & Admins:</strong> Have elevated privileges to view all records.</li>
            <li><strong>Employees:</strong> Restricted to self-view only.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default EmployeeManager;