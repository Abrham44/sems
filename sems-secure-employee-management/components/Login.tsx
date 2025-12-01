
import React, { useState } from 'react';
import { User } from '../types';
import { backend } from '../services/mockBackend';
import toast from 'react-hot-toast';
import { Shield, Lock, User as UserIcon, ArrowRight, Fingerprint, MessageSquare } from 'lucide-react';
import Button from './ui/Button';
import { useTheme } from '../contexts/ThemeContext';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Admin123!');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();

  const handleCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Simulate network delay for effect
      await new Promise(r => setTimeout(r, 800));
      const res = await backend.login(username, password);
      
      if (res.success && res.user) {
        setStep(2); 
        
        // Simulate receiving an SMS/Notification with the OTP
        if (res.otp) {
          toast((t) => (
            <div className="flex items-start w-full" onClick={() => toast.dismiss(t.id)}>
               <div className="flex-shrink-0 pt-0.5">
                 <div className="h-10 w-10 rounded-full bg-green-500 flex items-center justify-center">
                    <MessageSquare className="h-6 w-6 text-white" />
                 </div>
               </div>
               <div className="ml-3 flex-1">
                 <p className="text-sm font-medium text-slate-900">New Message</p>
                 <p className="text-sm text-slate-600">
                   SEMS Security Code: <strong className="text-indigo-600 font-mono text-lg">{res.otp}</strong>
                 </p>
               </div>
            </div>
          ), { 
            duration: 8000, 
            position: 'top-center',
            className: 'bg-white/90 backdrop-blur shadow-2xl border border-slate-200 rounded-2xl p-4 min-w-[320px]' 
          });
        }

      } else {
        toast.error(res.message || "Authentication failed");
      }
    } catch (e) {
      toast.error("System Error");
    } finally {
      setLoading(false);
    }
  };

  const handleMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    const isValid = await backend.verifyMfa(username, otp);
    setLoading(false);
    
    if (isValid) {
      const u = backend['users'].find((u: any) => u.username === username); 
      onLogin(u);
      toast.success("Secure Session Established", { icon: '🛡️' });
    } else {
      toast.error("Invalid Security Code");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-slate-50 dark:bg-slate-950">
      
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-purple-500/20 dark:bg-indigo-500/10 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-indigo-500/20 dark:bg-violet-500/10 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="w-full max-w-md relative z-10 animate-fade-in">
        {/* Card */}
        <div className="bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-white/50 dark:border-slate-800 shadow-2xl rounded-3xl overflow-hidden">
          
          {/* Header */}
          <div className="px-8 pt-10 pb-6 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/30 mb-6 transform rotate-3 hover:rotate-6 transition-transform">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight mb-2">SEMS Portal</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Secure Employee Management System</p>
          </div>

          {/* Form Area */}
          <div className="px-8 pb-10">
            {step === 1 ? (
              <form onSubmit={handleCredentials} className="space-y-5">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">Identity</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <UserIcon className="w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    </div>
                    <input 
                      type="text" 
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                      className="block w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                      placeholder="Username"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">Security Key</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    </div>
                    <input 
                      type="password" 
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="block w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 bg-slate-100 dark:bg-slate-800 dark:border-slate-700" />
                    <span className="ml-2">Remember me</span>
                  </label>
                  <a href="#" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 font-medium hover:underline">Forgot password?</a>
                </div>

                <Button 
                  type="submit" 
                  variant="primary" 
                  size="lg" 
                  className="w-full justify-between group"
                  isLoading={loading}
                >
                  <span>Sign In</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </form>
            ) : (
              <form onSubmit={handleMfa} className="space-y-6 animate-slide-up">
                <div className="text-center">
                  <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto mb-4 border border-indigo-100 dark:border-indigo-800">
                    <Fingerprint className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Verify Identity</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Enter the code sent to your secure device.<br/>
                  </p>
                </div>

                <input 
                  type="text" 
                  value={otp}
                  onChange={e => setOtp(e.target.value)}
                  maxLength={6}
                  placeholder="000 000"
                  className="block w-full text-center text-3xl tracking-[0.5em] font-mono font-bold rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white py-4 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all"
                  autoFocus
                />

                <div className="space-y-3">
                  <Button 
                    type="submit" 
                    variant="primary" 
                    size="lg" 
                    className="w-full"
                    isLoading={loading}
                  >
                    Authenticate
                  </Button>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="md" 
                    className="w-full"
                    onClick={() => setStep(1)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </div>
          
          <div className="bg-slate-50/80 dark:bg-slate-900/50 p-4 border-t border-slate-200 dark:border-slate-800 text-xs text-center text-slate-400">
            <p>Protected by reCAPTCHA and Enterprise Mock Security.</p>
          </div>
        </div>

        <div className="mt-8 text-center space-y-2">
           <p className="text-slate-500 dark:text-slate-400 text-xs uppercase tracking-widest font-semibold">Demo Credentials</p>
           <div className="flex flex-wrap justify-center gap-2 text-xs">
              <span className="bg-white/50 dark:bg-slate-800/50 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">admin / Admin123!</span>
              <span className="bg-white/50 dark:bg-slate-800/50 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">manager_fin / Pass123!</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
