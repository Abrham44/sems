import React, { useState } from 'react';
import { User, SystemContext } from '../types';
import { backend } from '../services/mockBackend';
import DocumentManager from './DocumentManager';
import AdminPanel from './AdminPanel';
import AuditLogs from './AuditLogs';
import EmployeeManager from './EmployeeManager';
import Layout from './Layout';
import Card from './ui/Card';
import { Activity, Users, FileText, Server } from 'lucide-react';

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

type View = 'DOCS' | 'EMPLOYEES' | 'ADMIN' | 'LOGS';

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
  const [currentView, setCurrentView] = useState<View>('DOCS');
  const [context, setContext] = useState<SystemContext>(backend.systemContext);

  const updateContext = (newCtx: SystemContext) => {
    backend.systemContext = newCtx;
    setContext({...newCtx});
  };

  // Metric Cards Component (Only shown on some views or top of dashboard)
  const MetricCard = ({ label, value, icon: Icon, colorClass }: any) => (
    <Card className="flex items-center space-x-4 p-5 hover:scale-[1.02] transition-transform cursor-default">
      <div className={`p-3 rounded-full ${colorClass} bg-opacity-10`}>
        <Icon className={`w-6 h-6 ${colorClass.replace('bg-', 'text-')}`} />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
      </div>
    </Card>
  );

  return (
    <Layout 
      user={user} 
      currentView={currentView} 
      onNavigate={setCurrentView} 
      onLogout={onLogout}
      context={context}
      onUpdateContext={updateContext}
    >
      {/* Overview Metrics - Always Visible or conditional */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-2">
        <MetricCard label="Active Users" value={backend['users'].length} icon={Users} colorClass="text-blue-600 bg-blue-600" />
        <MetricCard label="Documents" value={backend['documents'].length} icon={FileText} colorClass="text-emerald-600 bg-emerald-600" />
        <MetricCard label="System Load" value="12%" icon={Activity} colorClass="text-indigo-600 bg-indigo-600" />
        <MetricCard label="Server Status" value="Online" icon={Server} colorClass="text-amber-600 bg-amber-600" />
      </div>
      
      <div className="mt-4">
        {currentView === 'DOCS' && <DocumentManager user={user} context={context} />}
        {currentView === 'EMPLOYEES' && <EmployeeManager user={user} context={context} />}
        {currentView === 'ADMIN' && <AdminPanel user={user} />}
        {currentView === 'LOGS' && <AuditLogs user={user} />}
      </div>
    </Layout>
  );
};

export default Dashboard;