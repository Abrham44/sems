import React, { useState, useEffect } from 'react';
import { User } from './types';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './contexts/ThemeContext';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('sems_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (u: User) => {
    setUser(u);
    localStorage.setItem('sems_user', JSON.stringify(u));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('sems_user');
  };

  return (
    <ThemeProvider>
      <Toaster 
        position="top-right" 
        toastOptions={{ 
          className: 'dark:bg-slate-800 dark:text-white border dark:border-slate-700',
          duration: 4000 
        }} 
      />
      {loading ? (
        <div className="flex items-center justify-center h-screen bg-slate-50 dark:bg-slate-950 text-indigo-600 font-bold animate-pulse">
          Initializing Secure Environment...
        </div>
      ) : !user ? (
        <Login onLogin={handleLogin} />
      ) : (
        <Dashboard user={user} onLogout={handleLogout} />
      )}
    </ThemeProvider>
  );
}

export default App;