import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { api } from '../services/api';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('sfsd_user');
    if (!saved || saved === 'undefined') return null;
    try {
      return JSON.parse(saved);
    } catch {
      return null;
    }
  });
  const [activePage, setActivePage]   = useState('dashboard');
  const [pageHistory, setPageHistory] = useState(['dashboard']);
  const [authView, setAuthView]       = useState('landing'); // 'landing' | 'login'
  const [notifications]               = useState(3);
  
  // ── Theme (dark = your current look, light = new option) ──
  const [theme, setTheme] = useState(
    () => localStorage.getItem('sfsd_theme') || 'dark'
  );

  // Whenever `theme` changes: put it on <html data-theme="..."> and save it
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('sfsd_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // Restore the role accent colour after a page refresh.
  // (login() sets data-role, but a refresh keeps the user logged in
  //  without running login() again, so the attribute would be lost.)
  useEffect(() => {
    if (currentUser && currentUser.role) {
      document.documentElement.setAttribute('data-role', currentUser.role);
    }
  }, [currentUser]);

  const register = useCallback(async (payload) => {
    const res = await api.post('/auth/register', payload);
    return res.message;
  }, []);
  const login = useCallback(async (email, password, expectedRole) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user } = res.data;
    if (!token || !user) throw new Error("Invalid response from server");

if  (expectedRole && user.role !== expectedRole) {
throw new Error(`These credentials belong to a ${user.role} account, not ${expectedRole}. Select the correct role and try again.`);}
    localStorage.setItem('sfsd_token', token);
    localStorage.setItem('sfsd_user', JSON.stringify(user));
    setCurrentUser(user);
    setActivePage('dashboard');
    setPageHistory(['dashboard']);
    document.documentElement.setAttribute('data-role', user.role);
    return user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('sfsd_token');
    localStorage.removeItem('sfsd_user');
    setCurrentUser(null);
    setActivePage('dashboard');
    setPageHistory(['dashboard']);
    setAuthView('landing');
    document.documentElement.removeAttribute('data-role');
  }, []);

  const navigate = useCallback((page) => {
    setActivePage(page);
    setPageHistory((prev) => {
      if (prev[prev.length - 1] === page) return prev;
      return [...prev, page];
    });
  }, []);

  const goBack = useCallback(() => {
    setPageHistory((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.slice(0, -1);
      setActivePage(next[next.length - 1]);
      return next;
    });
  }, []);

  const canGoBack = pageHistory.length > 1;

  return (
    <AppContext.Provider value={{
      currentUser,
      activePage,
      authView,
      setAuthView,
      navigate,
      goBack,
      canGoBack,
      login,
      register,
      logout,
      notifications,
      theme,
      toggleTheme,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}




