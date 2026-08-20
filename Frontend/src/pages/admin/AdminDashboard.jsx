import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { Users, DollarSign, FileText, TrendingUp, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { StatCard, PageHeader, Section, Badge, Avatar } from '../../components/shared';
import { CHART_MONTHLY, APPLICATIONS, fmtKES, fmtDate } from '../../data/mockData';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext.jsx';

const CUSTOM_TOOLTIP = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#21262d', border: '1px solid #30363d', borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
      <div style={{ fontWeight: 600, marginBottom: 6, color: '#e6edf3' }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color, display: 'flex', gap: 8, justifyContent: 'space-between' }}>
          <span>{p.name}</span><span style={{ fontWeight: 600 }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
};

const ALERTS = [
  { icon: AlertTriangle, color: '#e3b341', text: '3 applications awaiting review for more than 48 hours' },
  { icon: Clock,         color: '#58a6ff', text: 'TechFund Kenya pledge renewal due in 7 days' },
  { icon: CheckCircle,   color: '#3fb950', text: 'June disbursement cycle processed — 41 students funded' },
];

const RECENT_APPS = APPLICATIONS.slice(0, 5);

const STATUS_V = { pending: 'warning', approved: 'success', review: 'info', rejected: 'danger' };

export default function AdminDashboard() {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [pendingLoading, setPendingLoading] = useState(true);
  const [pendingError, setPendingError] = useState('');
  const [approvingId, setApprovingId] = useState(null);
  const [exportLoading, setExportLoading] = useState(false);
  const [exportError, setExportError] = useState('');
  const { navigate } = useApp();

  useEffect(() => {
    loadPendingUsers();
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

  async function handleApprove(id) {
    setApprovingId(id);
    try {
      await api.put(`/admin/users/${id}/toggle-active`);
      setPendingUsers(prev => prev.filter(u => u.id !== id));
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
  return (
    <div>
      <PageHeader
        title="Platform Overview"
        subtitle="SFSD Admin Dashboard · June 2026"
      />

      {/* KPI Row */}
      <div className="stat-grid">
        <StatCard label="Registered Students" value="1,284" delta={4.2}  deltaLabel="vs May"  icon={<Users size={20} />} />
        <StatCard label="Active Donors"        value="89"    delta={2.1}  deltaLabel="vs May"  icon={<TrendingUp size={20} />} />
        <StatCard label="Disbursed (KES)"      value="4.2M"  delta={8.7}  deltaLabel="vs May"  icon={<DollarSign size={20} />} />
        <StatCard label="Pending Applications" value="37"    delta={-3.1} deltaLabel="vs May"  icon={<FileText size={20} />} />
      </div>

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

      {/* Charts row */}
      <div className="grid-2 mb-6">
        <Section title="Applications & Approvals" subtitle="6-month trend">
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={CHART_MONTHLY} barGap={4} barSize={12}>
              <CartesianGrid stroke="#21262d" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CUSTOM_TOOLTIP />} />
              <Bar dataKey="applications" name="Applications" fill="#6366f1" radius={[4,4,0,0]} />
              <Bar dataKey="approved"     name="Approved"     fill="#3fb950" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Section>

        <Section title="Monthly Disbursements" subtitle="KES '000">
          <ResponsiveContainer width="100%" height={210}>
            <LineChart data={CHART_MONTHLY}>
              <CartesianGrid stroke="#21262d" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CUSTOM_TOOLTIP />} />
              <Line type="monotone" dataKey="disbursed" name="Disbursed (K)" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4, strokeWidth: 0 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </Section>
      </div>

      {/* Bottom row */}
      <div className="grid-2">
        <Section title="Recent Applications" actions={<button className="btn btn-ghost btn-sm" style={{ color: 'var(--accent)' }}>View all →</button>}>
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Student</th><th>Amount</th><th>Status</th><th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {RECENT_APPS.map(app => (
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {ALERTS.map((a, i) => {
              const Icon = a.icon;
              return (
                <div key={i} style={{
                  display: 'flex', alignItems: 'flex-start', gap: 12,
                  padding: '12px 14px',
                  background: 'var(--surface-2)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-subtle)',
                }}>
                  <Icon size={15} color={a.color} style={{ marginTop: 2, flexShrink: 0 }} />
                  <span style={{ fontSize: 13, lineHeight: 1.5 }}>{a.text}</span>
                </div>
              );
            })}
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
