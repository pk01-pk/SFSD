import React, { useState } from 'react';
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
    notifications,
    goBack,
    canGoBack,
    logout,
    setAuthView,
    theme,
    toggleTheme,
  } = useApp();
  const [q, setQ] = useState('');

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
        <button className="icon-btn notif-btn" aria-label="Notifications">
          <Bell size={17} />
          {notifications > 0 && <span className="notif-dot" />}
        </button>
        <button className="icon-btn" aria-label="Logout" onClick={handleLogout} title="Log out">
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}