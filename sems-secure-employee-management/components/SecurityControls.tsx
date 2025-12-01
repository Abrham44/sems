import React from 'react';
import { SystemContext } from '../types';
import { formatTime } from '../services/securityUtils';
import { Sliders } from 'lucide-react';

interface Props {
  context: SystemContext;
  onUpdate: (c: SystemContext) => void;
  compact?: boolean;
}

const SecurityControls: React.FC<Props> = ({ context, onUpdate, compact }) => {
  return (
    <div className={`
      bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 
      ${compact ? 'p-2 flex items-center space-x-4 shadow-sm' : 'p-4 space-y-4 shadow'}
    `}>
       {!compact && (
         <div className="flex items-center space-x-2 mb-2 text-slate-400">
           <Sliders className="w-4 h-4" />
           <span className="text-xs font-bold uppercase tracking-wider">Environment Simulation</span>
         </div>
       )}

       <div className={`${compact ? 'flex-1 min-w-[150px]' : ''}`}>
         <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 font-mono mb-1">
           <span className="font-bold text-indigo-600 dark:text-indigo-400">{formatTime(context.currentTime)}</span>
           <span>{context.currentTime >= 9 && context.currentTime <= 18 ? "WORK_HOURS" : "OFF_HOURS"}</span>
         </div>
         <input 
           type="range" min="0" max="23.9" step="0.5" 
           value={context.currentTime}
           onChange={e => onUpdate({...context, currentTime: parseFloat(e.target.value)})}
           className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
         />
       </div>

       <div className={`flex items-center ${compact ? 'space-x-2 border-l border-slate-200 dark:border-slate-700 pl-4' : 'justify-between'}`}>
          <span className="text-xs text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">VPN Tunnel</span>
          <button 
            onClick={() => onUpdate({...context, isVpnActive: !context.isVpnActive})}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${context.isVpnActive ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`}
          >
            <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${context.isVpnActive ? 'translate-x-5' : 'translate-x-1'}`} />
          </button>
       </div>

       {!compact && (
         <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
           <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Spoof IP Address</label>
           <input 
             type="text"
             value={context.currentIp}
             onChange={e => onUpdate({...context, currentIp: e.target.value})}
             className="w-full px-2 py-1 text-xs font-mono bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded focus:ring-1 focus:ring-indigo-500 outline-none"
           />
         </div>
       )}
    </div>
  );
};

export default SecurityControls;