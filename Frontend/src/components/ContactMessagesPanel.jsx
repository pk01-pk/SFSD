import React, { useState, useEffect, useCallback } from 'react';
import { Mail } from 'lucide-react';
import { Section } from './shared';
import { fmtDate } from '../utils/format';
import { api } from '../services/api';

export default function ContactMessagesPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get('/admin/contact-messages');
      setItems(Array.isArray(res.data) ? res.data : []);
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

  async function remove(m) {
    if (!window.confirm(`Delete the message from ${m.name}? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/contact-messages/${m.id}`);
      setItems(prev => prev.filter(x => x.id !== m.id));
      if (openId === m.id) setOpenId(null);
    } catch (err) {
      setError(err.message);
    }
  }

  function replyLink(m) {
    const subject = encodeURIComponent('Re: your message to SFSD');
    const body = encodeURIComponent(`Hello ${m.name},\n\n`);
    return `mailto:${m.email}?subject=${subject}&body=${body}`;
  }

  return (
    <Section
      title="Contact Messages"
      subtitle={loading ? 'Loading…' : `${items.length} from the website contact form`}
      className="mb-6"
    >
      {error && (
        <div style={{ color: '#f85149', fontSize: 13, marginBottom: 10 }}>{error}</div>
      )}

      {!loading && !error && items.length === 0 && (
        <div style={{ color: 'var(--text-muted)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Mail size={14} /> No messages yet.
        </div>
      )}

      {items.map((m, i) => {
        const open = openId === m.id;
        return (
          <div
            key={m.id}
            style={{
              padding: '12px 0',
              borderBottom: i < items.length - 1 ? '1px solid var(--border-subtle)' : 'none',
            }}
          >
            <div
              onClick={() => setOpenId(open ? null : m.id)}
              style={{ display: 'flex', gap: 12, alignItems: 'flex-start', cursor: 'pointer' }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                  {m.name} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>· {m.email}</span>
                </div>
                {!open && (
                  <div style={{
                    color: 'var(--text-muted)', fontSize: 12.5, marginTop: 3,
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {m.message}
                  </div>
                )}
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: 11.5, flexShrink: 0 }}>
                {fmtDate(m.created_at)} · {open ? 'Hide' : 'Open'}
              </div>
            </div>

            {open && (
              <div style={{ marginTop: 10 }}>
                <div style={{
                  background: 'var(--surface-2)', border: '1px solid var(--border-subtle)',
                  borderRadius: 8, padding: '12px 14px', fontSize: 13.5, lineHeight: 1.7,
                  whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                }}>
                  {m.message}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                  <a className="btn btn-primary btn-sm" href={replyLink(m)}>
                    Reply by email
                  </a>
                  <button className="btn btn-secondary btn-sm" onClick={() => remove(m)}>
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </Section>
  );
}