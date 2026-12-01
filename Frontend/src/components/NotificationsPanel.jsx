import React, { useState, useEffect, useCallback } from 'react';
import { Bell } from 'lucide-react';
import { Section, Button } from './shared';
import { fmtDate } from '../utils/format';
import { api } from '../services/api';

const DOT = {
  success: '#3fb950',
  warning: '#d29922',
  info: '#58a6ff',
  error: '#f85149',
  danger: '#f85149',
};

function toList(res) {
  const d = res?.data;
  if (Array.isArray(d)) return d;
  if (d && typeof d === 'object') return Object.values(d).find(Array.isArray) || [];
  return [];
}

export default function NotificationsPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
  const res = await api.get('/notifications');
        setItems(toList(res));
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 60000);
    return () => clearInterval(timer);
  }, [load]);

  function tellTopbar() {
    window.dispatchEvent(new Event('sfsd:notifications'));
  }

  async function markRead(n) {
    if (n.is_read) return;
    setItems(prev => prev.map(x => (x.id === n.id ? { ...x, is_read: 1 } : x)));
    try {
      await api.put(`/notifications/${n.id}/read`);
      tellTopbar();
    } catch (err) {
      setError(err.message);
      load();
    }
  }

  async function markAll() {
    setItems(prev => prev.map(x => ({ ...x, is_read: 1 })));
    try {
      await api.put('/notifications/read-all');
      tellTopbar();
    } catch (err) {
      setError(err.message);
      load();
    }
  }

  const unread = items.filter(n => !n.is_read).length;
  const shown = items.slice(0, 6);

  return (
    <Section
      title="Notifications"
      subtitle={loading ? 'Loading…' : unread > 0 ? `${unread} unread` : 'You are all caught up'}
      className="mb-6"
      actions={
        unread > 0 ? (
          <Button variant="ghost" size="sm" onClick={markAll}>Mark all read</Button>
        ) : null
      }
    >
      {error && (
        <div style={{ color: '#f85149', fontSize: 13, marginBottom: 10 }}>{error}</div>
      )}

      {!loading && !error && shown.length === 0 && (
        <div style={{ color: 'var(--text-muted)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Bell size={14} /> No notifications yet.
        </div>
      )}

      {shown.map((n, i) => (
        <div
          key={n.id}
          onClick={() => markRead(n)}
          style={{
            display: 'flex', gap: 12, alignItems: 'flex-start',
            padding: '11px 0', cursor: n.is_read ? 'default' : 'pointer',
            borderBottom: i < shown.length - 1 ? '1px solid var(--border-subtle)' : 'none',
            opacity: n.is_read ? 0.6 : 1,
          }}
        >
          <span style={{
            width: 8, height: 8, borderRadius: '50%', marginTop: 6, flexShrink: 0,
            background: n.is_read ? 'var(--border)' : (DOT[n.type] || '#58a6ff'),
          }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: n.is_read ? 500 : 700, fontSize: 13.5 }}>{n.title}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: 12.5, marginTop: 2, lineHeight: 1.5 }}>
              {n.message}
            </div>
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: 11.5, flexShrink: 0 }}>
            {fmtDate(n.created_at)}
          </div>
        </div>
      ))}
    </Section>
  );
}