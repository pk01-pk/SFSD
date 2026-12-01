import React, { useState, useEffect } from 'react';
import { Users, FileText, TrendingUp, UserCheck } from 'lucide-react';
import { StatCard, PageHeader, Section, Badge, Avatar } from '../../components/shared';
import { fmtKES, fmtDate } from '../../utils/format';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext.jsx';
import NotificationsPanel from '../../components/NotificationsPanel.jsx';
import ContactMessagesPanel from '../../components/ContactMessagesPanel.jsx';

const STATUS_V = { pending: 'warning', approved: 'success', review: 'info', rejected: 'danger' };

function toAppRow(a) {
  const name =
    a.student_name ||
    a.name ||
    `${a.first_name || ''} ${a.last_name || ''}`.trim() ||
    a.email ||
    'Unknown';
  return {
    id: a.id,
    student: name,
    amount: Number(a.amount_requested ?? a.amount ?? 0),
    status: a.status || 'pending',
    submitted: a.created_at || a.submitted_at || a.submitted || null,
  };
}

export default function AdminDashboard() {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [pendingLoading, setPendingLoading] = useState(true);
  const [pendingError, setPendingError] = useState('');
  const [approvingId, setApprovingId] = useState(null);
  const [exportLoading, setExportLoading] = useState(false);
  const [exportError, setExportError] = useState('');
  const [stats, setStats] = useState({ students: 0, donors: 0, pendingApps: 0 });
  const [statsLoading, setStatsLoading] = useState(true);
  const [recentApps, setRecentApps] = useState([]);
  const { navigate } = useApp();

  useEffect(() => {
    loadPendingUsers();
    loadStats();
  }, []);

  async function loadPendingUsers() {
    setPendingLoading(true);
    setPendingError('');
    try {
      const res = await api.get('/admin/users?is_active=0');
      setPendingUsers(res.data || []);
    } catch (err) {
      setPendingError(err.message);
    } finally {
      setPendingLoading(false);
    }
  }

  async function loadStats() {
    setStatsLoading(true);
    const results = await Promise.allSettled([
      api.get('/students?limit=1'),
      api.get('/donors?limit=1'),
      api.get('/applications?status=pending&limit=1'),
      api.get('/applications?limit=5'),
    ]);

    const total = (r) => {
      if (r.status !== 'fulfilled') return 0;
      const v = r.value;
      if (v.pagination && typeof v.pagination.total === 'number') return v.pagination.total;
      return Array.isArray(v.data) ? v.data.length : 0;
    };

    setStats({
      students: total(results[0]),
      donors: total(results[1]),
      pendingApps: total(results[2]),
    });

    if (results[3].status === 'fulfilled') {
      const list = Array.isArray(results[3].value.data) ? results[3].value.data : [];
      setRecentApps(list.map(toAppRow));
    }
    setStatsLoading(false);
  }

  async function handleApprove(id) {
    setApprovingId(id);
    try {
      await api.put(`/admin/users/${id}/toggle-active`);
      setPendingUsers(prev => prev.filter(u => u.id !== id));
      loadStats();
    } catch (err) {
      setPendingError(err.message);
    } finally {
      setApprovingId(null);
    }
  }

  async function handleReject(id) {
    if (!window.confirm('Reject and permanently delete this registration? This cannot be undone.')) {
      return;
    }
    setApprovingId(id);
    try {
      await api.delete(`/admin/users/${id}/reject`);
      setPendingUsers(prev => prev.filter(u => u.id !== id));
    } catch (err) {
      setPendingError(err.message);
    } finally {
      setApprovingId(null);
    }
  }

  async function handleExportReport() {
    setExportLoading(true);
    setExportError('');
    try {
      const token = localStorage.getItem('sfsd_token');
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/admin/reports/export`, {
        method: 'GET',
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Export failed.');
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `sfsd-report-${new Date().toISOString().slice(0,10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(err.message);
    } finally {
      setExportLoading(false);
    }
  }

  const show = (n) => (statsLoading ? '…' : String(n));

  return (
    <div>
      <PageHeader
        title="Platform Overview"
        subtitle="SFSD Admin Dashboard"
      />

      {/* KPI Row */}
      <div className="stat-grid">
        <StatCard label="Registered Students"  value={show(stats.students)}    icon={<Users size={20} />} />
        <StatCard label="Registered Donors"    value={show(stats.donors)}      icon={<TrendingUp size={20} />} />
        <StatCard label="Pending Applications" value={show(stats.pendingApps)} icon={<FileText size={20} />} />
        <StatCard label="Pending Accounts"     value={pendingLoading ? '…' : String(pendingUsers.length)} icon={<UserCheck size={20} />} />
      </div>
      <NotificationsPanel />
      <ContactMessagesPanel />

      {/* Pending Accounts */}
      <Section title="Pending Accounts" subtitle={`${pendingUsers.length} awaiting approval`} className="mb-6">
        {pendingError && (
          <div style={{ color: '#f85149', fontSize: 13, marginBottom: 12 }}>{pendingError}</div>
        )}
        {pendingLoading ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading...</div>
        ) : pendingUsers.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No accounts awaiting approval.</div>
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Email</th><th>Role</th><th>Registered</th><th></th>
                </tr>
              </thead>
              <tbody>
                {pendingUsers.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <Avatar initials={u.email[0].toUpperCase()} size="sm" />
                        <span style={{ fontWeight: 500, fontSize: 13 }}>{u.email}</span>
                      </div>
                    </td>
                    <td><Badge variant="info">{u.role}</Badge></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{fmtDate(u.created_at)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          className="btn btn-primary btn-sm"
                          disabled={approvingId === u.id}
                          onClick={() => handleApprove(u.id)}
                        >
                          {approvingId === u.id ? 'Working...' : 'Approve'}
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          disabled={approvingId === u.id}
                          onClick={() => handleReject(u.id)}
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      {/* Bottom row */}
      <div className="grid-2">
        <Section
          title="Recent Applications"
          actions={<button className="btn btn-ghost btn-sm" style={{ color: 'var(--accent)' }} onClick={() => navigate('applications')}>View all →</button>}
        >
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Student</th><th>Amount</th><th>Status</th><th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {recentApps.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>No applications yet.</td></tr>
                )}
                {recentApps.map(app => (
                  <tr key={app.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <Avatar initials={app.student.split(' ').map(n => n[0]).join('')} size="sm" />
                        <div>
                          <div style={{ fontWeight: 500, fontSize: 13 }}>{app.student}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{app.id}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{fmtKES(app.amount)}</td>
                    <td><Badge variant={STATUS_V[app.status]}>{app.status}</Badge></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{fmtDate(app.submitted)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="Alerts & Actions">
          <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>
            {pendingUsers.length > 0
              ? `${pendingUsers.length} account(s) are waiting for your approval.`
              : 'Nothing needs your attention right now.'}
          </div>

          <div className="divider" />

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => navigate('matching')}
            >
              Run Matching
            </button>
            <button
              className="btn btn-secondary btn-sm"
              disabled={exportLoading}
              onClick={handleExportReport}
            >
              {exportLoading ? 'Exporting...' : 'Export Report'}
            </button>
          </div>
          {exportError && (
            <div style={{ fontSize: 12, marginTop: 4, color: '#f85149' }}>
              {exportError}
            </div>
          )}
        </Section>
      </div>
    </div>
  );
}