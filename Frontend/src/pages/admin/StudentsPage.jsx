import React, { useState, useMemo, useEffect } from 'react';
import { Search, Plus, Download } from 'lucide-react';
import { PageHeader, Section, Badge, Avatar, SlidePanel, DetailRow, Button, SortTh, STATUS_VARIANT } from '../../components/shared';
import { fmtKES, fmtDate } from '../../utils/format';
import { api } from '../../services/api';

const APP_VARIANT = {
  pending: 'warning', under_review: 'info', approved: 'success',
  partially_approved: 'success', rejected: 'danger', cancelled: 'info',
};
const COLS = [
  { key: 'name',    label: 'Student'  },
  { key: 'program', label: 'Program'  },
  { key: 'year',    label: 'Year'     },
  { key: 'gpa',     label: 'GPA'      },
  { key: 'funded',  label: 'Funded'   },
  { key: 'status',  label: 'Status'   },
];

// ── Convert a backend student row into the shape this page uses ──────────────
function normalizeStudent(s) {
  const first = s.first_name || '';
  const last = s.last_name || '';
  const fullName =
    s.name ||
    `${first} ${last}`.trim() ||
    (s.email ? s.email.split('@')[0] : 'Unnamed');

  return {
    id: String(s.id ?? s.student_id ?? s.user_id ?? ''),
    name: fullName,
    first_name: first,
    user_id: s.user_id,
    last_name: last,
    email: s.email || '',
    phone: s.phone || '',
    program: s.course || s.program || '—',
    year: s.year_of_study ?? s.year ?? '—',
    gpa: s.gpa ?? '—',
    funded: Number(s.funded || s.total_funded || 0),
    status: (s.is_active === 0 || s.is_active === false) ? 'pending' : (s.enrollment_status || 'active'),
    joined: s.created_at || s.joined || null,
  };
}

// ── CSV export helper ────────────────────────────────────────────────────────
function exportCSV(filename, columns, data) {
  const escape = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  };

  const header = columns.map(c => escape(c.label)).join(',');
  const lines = data.map(row => columns.map(c => escape(c.value(row))).join(','));
  const csv = [header, ...lines].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ── Add Student modal ────────────────────────────────────────────────────────
function AddStudentModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', program: '', year: '', gpa: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function update(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      // NOTE: adjust endpoint to match your backend route, e.g. '/admin/students'
      const res = await api.post('/students', form);
      onCreated(res.data);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    }}>
      <form onSubmit={handleSubmit} style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)', padding: 24, width: 420,
        display: 'flex', flexDirection: 'column', gap: 12,
      }}>
        <h3 style={{ margin: 0 }}>Add Student</h3>

        {error && <div style={{ color: '#f85149', fontSize: 13 }}>{error}</div>}

        {[
          ['name', 'Full Name'], ['email', 'Email'], ['phone', 'Phone'],
          ['program', 'Program'], ['year', 'Year'], ['gpa', 'GPA'],
        ].map(([key, label]) => (
          <div key={key}>
            <label style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</label>
            <input
              required={key !== 'phone'}
              value={form[key]}
              onChange={e => update(key, e.target.value)}
              style={{
                width: '100%', background: 'var(--bg)', border: '1px solid var(--border)',
                borderRadius: 6, padding: '7px 10px', color: 'var(--text)', fontSize: 13,
                marginTop: 4,
              }}
            />
          </div>
        ))}

        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            {saving ? 'Saving...' : 'Save Student'}
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [q,       setQ]       = useState('');
  const [filter,  setFilter]  = useState('all');
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [panel,   setPanel]   = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [panelError, setPanelError] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [studentApps, setStudentApps] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    loadStudents();
  }, []);

  async function loadStudents() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/students?limit=100');
      const list = Array.isArray(res.data) ? res.data : (res.data?.students || []);
      setStudents(list.map(normalizeStudent));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

    async function viewApplications() {
    setPanelError('');
    setStudentApps({ loading: true, list: [] });
    try {
      const res = await api.get(`/applications?student_id=${panel.id}&limit=100`);
      const list = Array.isArray(res.data) ? res.data : [];
      setStudentApps({ loading: false, list });
    } catch (err) {
      setStudentApps(null);
      setPanelError(err.message);
    }
  }  
    async function approveStudent() {
    if (!window.confirm(`Approve ${panel.name}? They will be able to log in.`)) return;
    setBusy(true);
    setPanelError('');
    try {
      await api.put(`/admin/users/${panel.user_id}/toggle-active`);
      await loadStudents();
      setPanel(null);
      setActionMsg(`${panel.name} has been approved and can now log in.`);
    } catch (err) {
      setPanelError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function rejectStudent() {
    if (!window.confirm(`Reject and permanently delete ${panel.name}'s registration? This cannot be undone.`)) return;
    setBusy(true);
    setPanelError('');
    try {
      await api.delete(`/admin/users/${panel.user_id}/reject`);
      await loadStudents();
      setPanel(null);
      setActionMsg(`${panel.name}'s registration has been rejected.`);
    } catch (err) {
      setPanelError(err.message);
    } finally {
      setBusy(false);
    }
  }
  function startEdit() {
    setPanelError('');
    setEditForm({
      first_name: panel.first_name || '',
      last_name: panel.last_name || '',
      phone: panel.phone || '',
      course: panel.program === '—' ? '' : panel.program,
      year_of_study: panel.year === '—' ? '' : panel.year,
      gpa: panel.gpa === '—' ? '' : panel.gpa,
    });
    setEditing(true);
  }

  async function saveEdit() {
    setBusy(true);
    setPanelError('');
    try {
      await api.put(`/students/${panel.id}`, {
        first_name: editForm.first_name || null,
        last_name: editForm.last_name || null,
        phone: editForm.phone || null,
        course: editForm.course || null,
        year_of_study: editForm.year_of_study === '' ? null : Number(editForm.year_of_study),
        gpa: editForm.gpa === '' ? null : Number(editForm.gpa),
      });
      await loadStudents();
      setEditing(false);
      setPanel(null);
      setActionMsg('Student details updated.');
    } catch (err) {
      setPanelError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggleSuspend() {
    const suspending = panel.status !== 'suspended';
    const word = suspending ? 'suspend' : 'reactivate';
    if (!window.confirm(`Are you sure you want to ${word} ${panel.name}?`)) return;
    setBusy(true);
    setPanelError('');
    try {
      await api.put(`/students/${panel.id}`, {
        enrollment_status: suspending ? 'suspended' : 'active',
      });
      await loadStudents();
      setPanel(null);
      setActionMsg(`${panel.name} has been ${suspending ? 'suspended' : 'reactivated'}.`);
    } catch (err) {
      setPanelError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function onSort(key) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  }

  const rows = useMemo(() => {
    return students
      .filter(s => filter === 'all' || s.status === filter)
      .filter(s => {
        const term = q.toLowerCase();
        return s.name.toLowerCase().includes(term) || s.program.toLowerCase().includes(term) || s.id.toLowerCase().includes(term);
      })
      .sort((a, b) => {
        const av = a[sortKey], bv = b[sortKey];
        const cmp = av < bv ? -1 : av > bv ? 1 : 0;
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [students, q, filter, sortKey, sortDir]);

  const statuses = ['all', 'active', 'pending', 'suspended'];

  function handleExport() {
    exportCSV('students-export.csv', [
      { label: 'Student ID',    value: s => s.id },
      { label: 'Name',          value: s => s.name },
      { label: 'Program',       value: s => s.program },
      { label: 'Year',          value: s => s.year },
      { label: 'GPA',           value: s => s.gpa },
      { label: 'Funded (KES)',  value: s => s.funded || 0 },
      { label: 'Status',        value: s => s.status },
      { label: 'Email',         value: s => s.email },
      { label: 'Phone',         value: s => s.phone },
      { label: 'Enrolled',      value: s => fmtDate(s.joined) },
    ], rows);
  }

  return (
    <div>
      <PageHeader
        title="Students"
        subtitle={`${students.length} registered · ${students.filter(s => s.status === 'active').length} active`}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleExport}><Download size={13} />Export</Button>
          </>
        }
      />

      {actionMsg && (
        <div style={{ color: '#3fb950', fontSize: 13, marginBottom: 12 }}>{actionMsg}</div>
      )}
      {/* Filters */}
      <div className="filter-pills">
        {statuses.map(f => (
          <button key={f} className={`pill${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'all' ? `All (${students.length})` : `${f.charAt(0).toUpperCase() + f.slice(1)} (${students.filter(s => s.status === f).length})`}
          </button>
        ))}
      </div>

      <Section>
        {/* Search bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '7px 12px', marginBottom: 16, maxWidth: 340 }}>
          <Search size={14} color="var(--text-faint)" />
          <input style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--text)', fontSize: 13, width: '100%' }} placeholder="Search by name, program, ID…" value={q} onChange={e => setQ(e.target.value)} />
        </div>

        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                {COLS.map(c => (
                  <SortTh key={c.key} colKey={c.key} label={c.label} sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
                ))}
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Loading students…</td></tr>
              )}
              {!loading && error && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: '#f85149' }}>{error}</td></tr>
              )}
              {!loading && !error && rows.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                  {students.length === 0 ? 'No students have registered yet.' : 'No students match your filters.'}
                </td></tr>
              )}
              {rows.map(s => (
                <tr key={s.id} className={panel?.id === s.id ? 'row-selected' : ''}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Avatar initials={s.name.split(' ').map(n => n[0]).join('')} size="sm" />
                      <div>
                        <div style={{ fontWeight: 500 }}>{s.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{s.id}</div>
                      </div>
                    </div>
                  </td>
                  <td>{s.program}</td>
                  <td>Year {s.year}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{s.gpa}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{s.funded ? fmtKES(s.funded) : <span style={{ color: 'var(--text-faint)' }}>—</span>}</td>
                  <td><Badge variant={STATUS_VARIANT[s.status]}>{s.status}</Badge></td>
                  <td>
             <Button variant="ghost" size="sm" onClick={() => { setPanel(s); setEditing(false); setPanelError(''); setActionMsg(''); setStudentApps(null); }}>View</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {panel && (
      <SlidePanel title={panel.name} onClose={() => { setPanel(null); setEditing(false); setStudentApps(null); }}>
<div style={{ marginBottom: 20 }}>
            <Avatar initials={panel.name.split(' ').map(n => n[0]).join('')} size="xl" />
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{panel.name}</div>
              <Badge variant={STATUS_VARIANT[panel.status]} style={{ marginTop: 6 }}>{panel.status}</Badge>
            </div>
          </div>
          <DetailRow label="Student ID"  value={panel.id}       mono />
          <DetailRow label="Program"     value={panel.program} />
          <DetailRow label="Year"        value={`Year ${panel.year}`} />
          <DetailRow label="GPA"         value={panel.gpa}     mono />
          <DetailRow label="Email"       value={panel.email} />
          <DetailRow label="Phone"       value={panel.phone} />
          <DetailRow label="Funded"      value={panel.funded ? fmtKES(panel.funded) : '—'} mono />
          <DetailRow label="Enrolled"    value={fmtDate(panel.joined)} />
                  {panelError && (
            <div style={{ color: '#f85149', fontSize: 13, marginTop: 16 }}>{panelError}</div>
          )}

          {editing ? (
            <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                ['first_name', 'First name', 'text'],
                ['last_name', 'Last name', 'text'],
                ['phone', 'Phone', 'text'],
                ['course', 'Program', 'text'],
                ['year_of_study', 'Year of study', 'number'],
                ['gpa', 'GPA', 'number'],
              ].map(([key, label, type]) => (
                <div key={key}>
                  <label style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</label>
                  <input
                    type={type}
                    step={key === 'gpa' ? '0.01' : undefined}
                    value={editForm[key] ?? ''}
                    onChange={e => setEditForm(prev => ({ ...prev, [key]: e.target.value }))}
                    style={{
                      width: '100%', background: 'var(--bg)', border: '1px solid var(--border)',
                      borderRadius: 6, padding: '7px 10px', color: 'var(--text)', fontSize: 13,
                      marginTop: 4,
                    }}
                  />
                </div>
              ))}
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <Button variant="primary" size="sm" onClick={saveEdit} disabled={busy}>
                  {busy ? 'Saving...' : 'Save'}
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setEditing(false)}>Cancel</Button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 20 }}>
            {panel.status === 'pending' && (
                <>
                  <Button variant="primary" size="sm" onClick={approveStudent} disabled={busy}>Approve</Button>
                  <Button variant="danger" size="sm" onClick={rejectStudent} disabled={busy}>Reject</Button>
                </>
              )}
              <Button variant="secondary" size="sm" onClick={startEdit}>Edit Student</Button>
              <Button variant="secondary" size="sm" onClick={viewApplications}>View Applications</Button>
              {panel.status !== 'pending' && (
                <Button variant="danger" size="sm" onClick={toggleSuspend} disabled={busy}>
                  {panel.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                </Button>
              )}
            </div>
          )}
                  {studentApps && (
            <div style={{ marginTop: 24 }}>
              <div style={{
                fontSize: 11, color: 'var(--text-muted)', fontWeight: 600,
                textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8,
              }}>
                Applications
              </div>
              {studentApps.loading && (
                <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading…</div>
              )}
              {!studentApps.loading && studentApps.list.length === 0 && (
                <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                  This student has not submitted any applications.
                </div>
              )}
              {studentApps.list.map(a => (
                <div key={a.id} style={{
                  background: 'var(--surface-2)', border: '1px solid var(--border-subtle)',
                  borderRadius: 8, padding: '10px 12px', marginBottom: 8,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ fontWeight: 500, fontSize: 13 }}>#{a.id} · {a.title}</span>
                    <Badge variant={APP_VARIANT[a.status] || 'info'}>
                      {String(a.status).replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    {fmtKES(Number(a.amount_requested || 0))} · {a.academic_year || '—'} · {fmtDate(a.submitted_at || a.created_at)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </SlidePanel>
      )}

      {showAdd && (
        <AddStudentModal
          onClose={() => setShowAdd(false)}
          onCreated={() => loadStudents()}
        />
      )}
    </div>
  );
}