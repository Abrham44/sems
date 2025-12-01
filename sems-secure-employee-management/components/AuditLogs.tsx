import React, { useEffect, useState } from 'react';
import { User, AuditLog } from '../types';
import { backend } from '../services/mockBackend';
import { Activity } from 'lucide-react';
import Card from './ui/Card';

interface Props {
  user: User;
}

const AuditLogs: React.FC<Props> = ({ user }) => {
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    try {
      const data = backend.getLogs(user);
      setLogs([...data]);
    } catch (e) {
      console.error(e);
    }
  }, [user]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center">
          <Activity className="w-7 h-7 mr-3 text-indigo-600 dark:text-indigo-400" /> Audit Trails
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Immutable, encrypted record of system events.</p>
      </div>
      
      <Card noPadding className="bg-slate-950 border-slate-800 shadow-2xl overflow-hidden font-mono text-xs md:text-sm">
        <div className="bg-slate-900 p-3 border-b border-slate-800 flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span className="ml-2 text-slate-400">secure_logs.json</span>
        </div>
        <div className="max-h-[600px] overflow-y-auto p-4 space-y-2 custom-scrollbar">
          {logs.map((log) => (
            <div key={log.id} className="grid grid-cols-12 gap-2 hover:bg-slate-900/50 p-1 rounded transition-colors group">
              <span className="col-span-2 text-slate-500">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
              <span className="col-span-2 text-indigo-400 font-bold">{log.username}</span>
              <span className="col-span-2 text-purple-400">{log.action}</span>
              <span className={`col-span-1 font-bold ${log.status === 'SUCCESS' ? 'text-green-400' : 'text-red-500'}`}>
                {log.status}
              </span>
              <span className="col-span-5 text-slate-300 truncate group-hover:whitespace-normal group-hover:break-words">
                {log.details}
              </span>
            </div>
          ))}
          {logs.length === 0 && <div className="text-slate-500 italic">No system events recorded.</div>}
          <div className="text-indigo-500 animate-pulse mt-4">_ awaiting new events...</div>
        </div>
      </Card>
    </div>
  );
};

export default AuditLogs;