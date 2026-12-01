import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Search, Bell, ArrowLeft, LogOut, Sun, Moon } from 'lucide-react';
import { useApp } from '../context/AppContext';

const PAGE_LABELS = {
  dashboard:    'Dashboard',
  students:     'Students',
  donors:       'Donors',
  applications: 'Applications',
  matching:     'Matching Engine',
  analytics:    'Analytics',
  payments:     'Payments',
  apply:        'Apply for Aid',
  myapps:       'My Applications',
  impact:       'My Impact',
  profile:      'Profile & Settings',
};

export default function Topbar() {
  const {
    activePage,
    navigate,
    goBack,
    canGoBack,
    logout,
    setAuthView,
    theme,
    toggleTheme,
  } = useApp();
  const [q, setQ] = useState('');
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    let alive = true;
    async function loadCount() {
      try {
        const res = await api.get('/notifications');
        const d = res?.data;
        const list = Array.isArray(d)
          ? d
          : (d && typeof d === 'object' ? Object.values(d).find(Array.isArray) || [] : []);
        if (alive) setUnread(list.filter(n => !n.is_read).length);
      } catch (err) {
        // the bell is optional, ignore failures
      }
    }
    loadCount();
    window.addEventListener('sfsd:notifications', loadCount);
    return () => {
      alive = false;
      window.removeEventListener('sfsd:notifications', loadCount);
    };
  }, [activePage]);

  function handleLogout() {
    logout();
    setAuthView('login');
  }

  return (
    <header className="topbar">
      {canGoBack && (
        <button className="icon-btn back-btn" aria-label="Go back" onClick={goBack}>
          <ArrowLeft size={17} />
        </button>
      )}
      <span className="topbar-title">{PAGE_LABELS[activePage] || activePage}</span>
      <div className="topbar-search">
        <Search size={14} color="var(--text-faint)" />
        <input
          placeholder="Search..."
          value={q}
          onChange={e => setQ(e.target.value)}
          aria-label="Search"
        />
      </div>
      <div className="topbar-right">
        <button
          className="icon-btn"
          aria-label="Toggle theme"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
               <button
          className="icon-btn notif-btn"
          aria-label="Notifications"
          title={unread > 0 ? `${unread} unread notification${unread === 1 ? '' : 's'}` : 'No new notifications'}
          onClick={() => navigate('dashboard')}
        >
          <Bell size={17} />
          {unread > 0 && <span className="notif-dot" />}
        </button>
        <button className="icon-btn" aria-label="Logout" onClick={handleLogout} title="Log out">
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}