import React, { useState } from 'react';
import { User, Role, SystemContext } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { 
  ShieldCheck, FileText, Users, Activity, LogOut, Briefcase, 
  Menu, X, Moon, Sun, Settings, Bell, Search 
} from 'lucide-react';
import SecurityControls from './SecurityControls';
import Button from './ui/Button';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  currentView: string;
  onNavigate: (view: any) => void;
  onLogout: () => void;
  context: SystemContext;
  onUpdateContext: (ctx: SystemContext) => void;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, user, currentView, onNavigate, onLogout, context, onUpdateContext 
}) => {
  const { theme, toggleTheme } = useTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const NavItem = ({ view, label, icon: Icon, restrictedTo }: { view: string, label: string, icon: any, restrictedTo?: Role[] }) => {
    if (restrictedTo && !restrictedTo.includes(user.role)) return null;
    const isActive = currentView === view;
    return (
      <button 
        onClick={() => {
          onNavigate(view);
          setIsSidebarOpen(false);
        }}
        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 group relative overflow-hidden ${
          isActive 
            ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-semibold shadow-sm' 
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
        }`}
      >
        {isActive && (
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-600 rounded-r-full" />
        )}
        <Icon className={`h-5 w-5 transition-colors ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`} />
        <span className="truncate">{label}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex font-sans transition-colors duration-300">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 
        transform transition-transform duration-300 ease-in-out lg:transform-none flex flex-col
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo Area */}
        <div className="h-16 flex items-center px-6 border-b border-slate-100 dark:border-slate-800/50">
          <div className="flex items-center space-x-2">
            <div className="bg-gradient-to-tr from-indigo-600 to-violet-500 p-1.5 rounded-lg shadow-lg shadow-indigo-500/20">
              <ShieldCheck className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-slate-900 dark:text-white leading-none">SEMS</h1>
              <span className="text-[10px] font-medium text-indigo-600 dark:text-indigo-400 tracking-wider uppercase">Enterprise</span>
            </div>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)} 
            className="lg:hidden ml-auto p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">Main Menu</div>
          <NavItem view="DOCS" label="Documents" icon={FileText} />
          <NavItem view="EMPLOYEES" label="Employees" icon={Briefcase} />
          
          <div className="mt-6 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">System</div>
          <NavItem view="ADMIN" label="Administration" icon={Users} restrictedTo={[Role.ADMIN, Role.HR]} />
          <NavItem view="LOGS" label="Audit Logs" icon={Activity} restrictedTo={[Role.ADMIN, Role.AUDITOR]} />
        </div>

        {/* User Profile Snippet */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
          <div className="flex items-center space-x-3 mb-4">
             <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-800">
               {user.username.charAt(0).toUpperCase()}
             </div>
             <div className="flex-1 min-w-0">
               <div className="text-sm font-medium text-slate-900 dark:text-white truncate">{user.username}</div>
               <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.role}</div>
             </div>
          </div>
          <Button variant="secondary" size="sm" onClick={onLogout} className="w-full justify-center">
            <LogOut className="h-4 w-4 mr-2" /> Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Header */}
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 h-16 sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 mr-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="hidden sm:flex items-center max-w-xs w-full">
              <div className="relative w-full">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-slate-400" />
                </div>
                <input 
                  type="text" 
                  className="block w-full pl-10 pr-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg leading-5 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-colors"
                  placeholder="Search resources..."
                />
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3 sm:space-x-4">
             {/* Simulation Widget Toggle could go here */}
            <div className="hidden md:block">
              <SecurityControls context={context} onUpdate={onUpdateContext} compact />
            </div>

            <button className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" />
            </button>
            
            <button 
              onClick={toggleTheme} 
              className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-indigo-600" />}
            </button>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 scroll-smooth">
          <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
            {children}
          </div>
          <div className="h-10"></div>
        </main>
      </div>
    </div>
  );
};

export default Layout;