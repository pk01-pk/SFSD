import React, { useState, useMemo, useEffect } from 'react';
import { Search, Plus, Download } from 'lucide-react';
import { PageHeader, Section, Badge, Avatar, SlidePanel, DetailRow, Button, SortTh, STATUS_VARIANT } from '../../components/shared';
import { fmtKES, fmtDate } from '../../utils/format';
import { api } from '../../services/api';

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
                    <Button variant="ghost" size="sm" onClick={() => setPanel(s)}>View</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {panel && (
        <SlidePanel title={panel.name} onClose={() => setPanel(null)}>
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
          <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
            <Button variant="primary"   size="sm">Edit Student</Button>
            <Button variant="secondary" size="sm">View Applications</Button>
            <Button variant="danger"    size="sm">Suspend</Button>
          </div>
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