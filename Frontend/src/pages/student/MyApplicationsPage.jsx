import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { PageHeader, Badge, SlidePanel, DetailRow, Button } from '../../components/shared';
import { useApp } from '../../context/AppContext';
import { fmtKES, fmtDate } from '../../utils/format';
import { api } from '../../services/api';

const VARIANT = {
  pending: 'warning',
  under_review: 'info',
  approved: 'success',
  partially_approved: 'success',
  rejected: 'danger',
  cancelled: 'info',
};

const label = (s) => String(s || '').replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase());

export default function MyApplicationsPage() {
  const { navigate } = useApp();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [panel, setPanel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/applications?limit=100');
      setApps(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function cancelApp(app) {
    if (!window.confirm('Cancel this application?')) return;
    setCancelling(true);
    setError('');
    try {
      await api.delete(`/applications/${app.id}`);
      setApps(prev => prev.map(a => (a.id === app.id ? { ...a, status: 'cancelled' } : a)));
      setPanel(p => (p && p.id === app.id ? { ...p, status: 'cancelled' } : p));
    } catch (err) {
      setError(err.message);
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="My Applications"
        subtitle={loading ? 'Loading…' : `${apps.length} application${apps.length === 1 ? '' : 's'} submitted`}
        actions={
          <Button variant="primary" size="sm" onClick={() => navigate('apply')}>
            <Plus size={13} />New Application
          </Button>
        }
      />

      {error && <div style={{ color: '#f85149', fontSize: 13, marginBottom: 12 }}>{error}</div>}

      {!loading && !error && apps.length === 0 && (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
          You have not submitted any applications yet.
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {apps.map(app => (
          <div
            key={app.id}
            onClick={() => setPanel(app)}
            className="card-accent"
            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <span style={{ fontWeight: 700, fontSize: 14.5 }}>{app.title}</span>
                <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>#{app.id}</span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                {fmtKES(app.amount_requested)} requested · Submitted {fmtDate(app.submitted_at || app.created_at)}
              </div>
            </div>
            <Badge variant={VARIANT[app.status] || 'info'}>{label(app.status)}</Badge>
          </div>
        ))}
      </div>

      {panel && (
        <SlidePanel title={`Application #${panel.id}`} onClose={() => setPanel(null)}>
          <div style={{ marginBottom: 18 }}>
            <Badge variant={VARIANT[panel.status] || 'info'}>{label(panel.status)}</Badge>
          </div>
          <DetailRow label="Title"            value={panel.title || '—'} />
          <DetailRow label="Fee Category"     value={panel.fee_category_name || '—'} />
          <DetailRow label="Term"             value={[panel.academic_year, panel.semester].filter(Boolean).join(' · ') || '—'} />
          <DetailRow label="Amount Requested" value={fmtKES(panel.amount_requested)} mono />
          <DetailRow label="Amount Approved"  value={panel.amount_approved != null ? fmtKES(panel.amount_approved) : '—'} mono />
          <DetailRow label="Submitted"        value={fmtDate(panel.submitted_at || panel.created_at)} />

          <div style={{ marginTop: 18 }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
              Your Statement
            </div>
            <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: '14px 16px', fontSize: 13.5, lineHeight: 1.7 }}>
              {panel.reason || 'No statement provided.'}
            </div>
          </div>

          {panel.admin_notes && (
            <div style={{ marginTop: 18 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
                Notes from the administrator
              </div>
              <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: '14px 16px', fontSize: 13.5, lineHeight: 1.7 }}>
                {panel.admin_notes}
              </div>
            </div>
          )}

          {panel.status === 'pending' && (
            <div style={{ marginTop: 20 }}>
              <Button variant="danger" size="sm" disabled={cancelling} onClick={() => cancelApp(panel)}>
                {cancelling ? 'Cancelling…' : 'Cancel application'}
              </Button>
            </div>
          )}
        </SlidePanel>
      )}
    </div>
  );
}