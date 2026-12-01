import React, { useState, useEffect, useMemo } from 'react';
import { Check, X, Flag } from 'lucide-react';
import {
  PageHeader, Section, Badge, Avatar, SlidePanel, DetailRow, Button, SortTh,
} from '../../components/shared';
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

const STATUSES = ['all', 'pending', 'under_review', 'approved', 'rejected'];

const niceLabel = (s) =>
  s === 'all' ? 'All' : s.replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase());

function normalize(a) {
  return {
    id: a.id,
    student: a.student_name || 'Unknown',
    program: a.course || a.institution || '—',
    institution: a.institution || '—',
    title: a.title || '—',
    category: a.fee_category_name || '—',
    amount: Number(a.amount_requested || 0),
    approved: a.amount_approved != null ? Number(a.amount_approved) : null,
    term: [a.academic_year, a.semester].filter(Boolean).join(' · ') || '—',
    status: String(a.status || 'pending').toLowerCase(),
    submitted: a.submitted_at || a.created_at || null,
    statement: a.reason || '',
    notes: a.admin_notes || '',
    gpa: null,
  };
}

export default function ApplicationsPage() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [panel, setPanel] = useState(null);
  const [sortKey, setSortKey] = useState('submitted');
  const [sortDir, setSortDir] = useState('desc');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    loadApps();
  }, []);

  async function loadApps() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/applications?limit=100');
      const list = Array.isArray(res.data) ? res.data : [];
      setApps(list.map(normalize));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function onSort(key) {
    if (sortKey === key) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  }

  async function openPanel(app) {
    setPanel(app);
    try {
      const res = await api.get(`/applications/${app.id}`);
      const gpa = res.data?.gpa ?? null;
      setPanel(p => (p && p.id === app.id ? { ...p, gpa } : p));
    } catch (err) {
      // GPA is optional detail, so ignore failures here
    }
  }

  async function act(app, newStatus) {
    if (app.status === newStatus) return;
    if (newStatus === 'rejected' && !window.confirm(
      app.status === 'approved'
        ? 'This application was approved earlier. Reject it now?'
        : 'Reject this application?'
    )) return;
    setBusyId(app.id);
    setError('');
    try {
      const body = { status: newStatus };
      if (newStatus === 'approved') body.amount_approved = app.amount;
      await api.put(`/applications/${app.id}/review`, body);
      const newApproved = newStatus === 'approved' ? app.amount : null;
      setApps(prev => prev.map(a => (a.id === app.id ? { ...a, status: newStatus, approved: newApproved } : a)));
      setPanel(p => (p && p.id === app.id ? { ...p, status: newStatus, approved: newApproved } : p));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const rows = useMemo(() => {
    return apps
      .filter(a => filter === 'all' || a.status === filter)
      .sort((a, b) => {
        const av = a[sortKey];
        const bv = b[sortKey];
        const c = av < bv ? -1 : av > bv ? 1 : 0;
        return sortDir === 'asc' ? c : -c;
      });
  }, [apps, filter, sortKey, sortDir]);

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = s === 'all' ? apps.length : apps.filter(a => a.status === s).length;
    return acc;
  }, {});

  return (
    <div>
      <PageHeader
        title="Applications"
        subtitle={`${counts.pending} pending review · ${counts.approved} approved`}
      />

      <div className="filter-pills">
        {STATUSES.map(s => (
          <button
            key={s}
            className={`pill${filter === s ? ' active' : ''}`}
            onClick={() => setFilter(s)}
          >
            {niceLabel(s)} ({counts[s]})
          </button>
        ))}
      </div>

      {error && (
        <div style={{ color: '#f85149', fontSize: 13, marginBottom: 12 }}>{error}</div>
      )}

      <Section>
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <SortTh colKey="id"        label="ID"        sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
                <SortTh colKey="student"   label="Student"   sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
                <SortTh colKey="program"   label="Program"   sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
                <SortTh colKey="amount"    label="Amount"    sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
                <SortTh colKey="status"    label="Status"    sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
                <SortTh colKey="submitted" label="Submitted" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Loading applications…</td></tr>
              )}
              {!loading && rows.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                  {apps.length === 0 ? 'No applications have been submitted yet.' : 'No applications match this filter.'}
                </td></tr>
              )}
              {rows.map(app => (
                <tr key={app.id} className={panel?.id === app.id ? 'row-selected' : ''}>
                  <td className="tbl-mono" style={{ color: 'var(--accent)' }}>#{app.id}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <Avatar initials={app.student.split(' ').map(n => n[0]).join('')} size="sm" />
                      <span style={{ fontWeight: 500 }}>{app.student}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{app.program}</td>
                  <td className="tbl-mono">{fmtKES(app.amount)}</td>
                  <td><Badge variant={VARIANT[app.status] || 'info'}>{niceLabel(app.status)}</Badge></td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{fmtDate(app.submitted)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {app.status !== 'cancelled' && (
                        <>
                          <button
                            className="btn btn-ghost btn-sm"
                            title="Approve"
                            disabled={busyId === app.id}
                            onClick={() => act(app, 'approved')}
                            style={{ color: 'var(--success)', padding: '4px 8px' }}
                          >
                            <Check size={14} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            title="Mark under review"
                            disabled={busyId === app.id || app.status === 'under_review'}
                            onClick={() => act(app, 'under_review')}
                            style={{ color: 'var(--warning)', padding: '4px 8px' }}
                          >
                            <Flag size={14} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            title="Reject"
                            disabled={busyId === app.id}
                            onClick={() => act(app, 'rejected')}
                            style={{ color: 'var(--danger)', padding: '4px 8px' }}
                          >
                            <X size={14} />
                          </button>
                        </>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => openPanel(app)}>
                        Review
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {panel && (
        <SlidePanel title={`Application #${panel.id}`} onClose={() => setPanel(null)}>
          <div style={{ marginBottom: 18 }}>
            <Badge variant={VARIANT[panel.status] || 'info'}>{niceLabel(panel.status)}</Badge>
          </div>

          <DetailRow label="Applicant"        value={panel.student} />
          <DetailRow label="Institution"      value={panel.institution} />
          <DetailRow label="Course"           value={panel.program} />
          <DetailRow label="GPA"              value={panel.gpa != null ? String(panel.gpa) : '—'} mono />
          <DetailRow label="Fee Category"     value={panel.category} />
          <DetailRow label="Title"            value={panel.title} />
          <DetailRow label="Amount Requested" value={fmtKES(panel.amount)} mono />
          <DetailRow label="Amount Approved"  value={panel.approved != null ? fmtKES(panel.approved) : '—'} mono />
          <DetailRow label="Term"             value={panel.term} />
          <DetailRow label="Submitted"        value={fmtDate(panel.submitted)} />

          <div style={{ marginTop: 18, marginBottom: 4 }}>
            <div style={{
              fontSize: 11, color: 'var(--text-muted)', fontWeight: 600,
              textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8,
            }}>
              Statement of Need
            </div>
            <div style={{
              background: 'var(--surface-2)', border: '1px solid var(--border-subtle)',
              borderRadius: 8, padding: '14px 16px', fontSize: 13.5, lineHeight: 1.7,
              color: 'var(--text)',
            }}>
              {panel.statement || 'No statement provided.'}
            </div>
          </div>

          {panel.status !== 'cancelled' && (
            <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
              <Button variant="primary" size="sm" disabled={busyId === panel.id} onClick={() => act(panel, 'approved')}>
                <Check size={13} /> Approve
              </Button>
              <Button variant="secondary" size="sm" disabled={busyId === panel.id || panel.status === 'under_review'} onClick={() => act(panel, 'under_review')}>
                <Flag size={13} /> Under Review
              </Button>
              <Button variant="danger" size="sm" disabled={busyId === panel.id} onClick={() => act(panel, 'rejected')}>
                <X size={13} /> Reject
              </Button>
            </div>
          )}
        </SlidePanel>
      )}
    </div>
  );
}