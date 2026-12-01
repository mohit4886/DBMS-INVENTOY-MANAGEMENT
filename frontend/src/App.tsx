import React, { useEffect, useState } from 'react';
import { AuthPage } from './components/AuthPage';
import { InventoryDashboard } from './components/InventoryDashboard';
import { SuperAdminPanel } from './components/SuperAdminPanel';
import api from './api';

export function App() {
  const [user, setUser] = useState<any>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const savedTheme = localStorage.getItem('darkMode');
    if (savedTheme !== null) return savedTheme === 'true';
    const savedUser = localStorage.getItem('user');
    return savedUser ? Boolean(JSON.parse(savedUser).darkMode) : true;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('darkMode', String(darkMode));
  }, [darkMode]);

  const handleToggleDark = async () => {
    const next = !darkMode;
    setDarkMode(next);
    if (user) {
      try {
        const { data } = await api.put('/auth/profile', { darkMode: next });
        handleUserUpdate(data.user);
      } catch {
        // Ignore if offline
      }
    }
  };

  const handleUserUpdate = (updatedUser: any) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (!user) {
    return (
      <AuthPage
        onLoginSuccess={(u) => {
          setUser(u);
          if (typeof u.darkMode === 'boolean') setDarkMode(u.darkMode);
        }}
        darkMode={darkMode}
        onToggleDark={handleToggleDark}
      />
    );
  }

  if (user.role === 'SUPER_ADMIN') {
    return <SuperAdminPanel onLogout={handleLogout} darkMode={darkMode} onToggleDark={handleToggleDark} />;
  }

  return (
    <InventoryDashboard
      user={user}
      onUserUpdate={handleUserUpdate}
      onLogout={handleLogout}
      darkMode={darkMode}
      onToggleDark={handleToggleDark}
    />
  );
}

export default App;
