import React, { useState } from 'react';
import { Plus, Download } from 'lucide-react';
import { PageHeader, Badge, SlidePanel, DetailRow, Button, STATUS_VARIANT } from '../../components/shared';
import { DONORS, fmtKES } from '../../data/mockData';
import { api } from '../../services/api';

const TYPE_COLORS = { Corporate: '#6366f1', Individual: '#f59e0b', 'Alumni Group': '#58a6ff', NGO: '#10b981' };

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

// ── Add Donor modal ──────────────────────────────────────────────────────────
function AddDonorModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    name: '', type: 'Corporate', contact: '', email: '', focus: '',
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
      // NOTE: adjust endpoint to match your backend route, e.g. '/admin/donors'
      const res = await api.post('/donors', form);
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
        <h3 style={{ margin: 0 }}>Add Donor</h3>

        {error && <div style={{ color: '#f85149', fontSize: 13 }}>{error}</div>}

        <div>
          <label style={{ fontSize: 12, color: 'var(--text-muted)' }}>Name</label>
          <input
            required
            value={form.name}
            onChange={e => update('name', e.target.value)}
            style={{
              width: '100%', background: 'var(--bg)', border: '1px solid var(--border)',
              borderRadius: 6, padding: '7px 10px', color: 'var(--text)', fontSize: 13,
              marginTop: 4,
            }}
          />
        </div>

        <div>
          <label style={{ fontSize: 12, color: 'var(--text-muted)' }}>Type</label>
          <select
            value={form.type}
            onChange={e => update('type', e.target.value)}
            style={{
              width: '100%', background: 'var(--bg)', border: '1px solid var(--border)',
              borderRadius: 6, padding: '7px 10px', color: 'var(--text)', fontSize: 13,
              marginTop: 4,
            }}
          >
            {Object.keys(TYPE_COLORS).map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {[
          ['contact', 'Contact Person'], ['email', 'Email'], ['focus', 'Focus Area'],
        ].map(([key, label]) => (
          <div key={key}>
            <label style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</label>
            <input
              required={key !== 'focus'}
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
            {saving ? 'Saving...' : 'Save Donor'}
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function DonorsPage() {
  const [donors, setDonors] = useState(DONORS);
  const [panel, setPanel] = useState(null);
  const [filter, setFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);

  const types = ['all', 'Corporate', 'Individual', 'Alumni Group', 'NGO'];
  const rows  = filter === 'all' ? donors : donors.filter(d => d.type === filter);

  function handleExport() {
    exportCSV('donors-export.csv', [
      { label: 'Donor ID',              value: d => d.id },
      { label: 'Name',                  value: d => d.name },
      { label: 'Type',                  value: d => d.type },
      { label: 'Contact',               value: d => d.contact },
      { label: 'Email',                 value: d => d.email },
      { label: 'Total Donated (KES)',   value: d => d.total },
      { label: 'Students Sponsored',    value: d => d.students },
      { label: 'Focus',                 value: d => d.focus },
      { label: 'Member Since',          value: d => d.since },
      { label: 'Status',                value: d => d.status },
    ], rows);
  }

  return (
    <div>
      <PageHeader
        title="Donors"
        subtitle={`${donors.length} registered · ${donors.filter(d => d.status === 'active').length} active`}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleExport}><Download size={13} />Export</Button>
            <Button variant="primary" size="sm" onClick={() => setShowAdd(true)}><Plus size={13} />Add Donor</Button>
          </>
        }
      />

      <div className="filter-pills">
        {types.map(t => (
          <button key={t} className={`pill${filter === t ? ' active' : ''}`} onClick={() => setFilter(t)}>
            {t === 'all' ? `All (${donors.length})` : t}
          </button>
        ))}
      </div>

      <div className="grid-2">
        {rows.map(d => {
          const accentColor = TYPE_COLORS[d.type] || '#8b949e';
          return (
            <div
              key={d.id}
              onClick={() => setPanel(d)}
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderLeft: `3px solid ${accentColor}`,
                borderRadius: 'var(--radius-lg)',
                padding: '18px 20px',
                cursor: 'pointer',
                transition: 'background 0.12s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--surface)'}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 10,
                    background: `${accentColor}18`, border: `1px solid ${accentColor}33`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 16, fontWeight: 700, color: accentColor,
                  }}>
                    {d.name[0]}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{d.name}</div>
                    <span style={{
                      fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em',
                      padding: '2px 7px', borderRadius: 20,
                      background: `${accentColor}18`, color: accentColor,
                      border: `1px solid ${accentColor}33`,
                    }}>{d.type}</span>
                  </div>
                </div>
                <Badge variant={STATUS_VARIANT[d.status]}>{d.status}</Badge>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
                {[
                  ['Total Given',  fmtKES(d.total)],
                  ['Students',     d.students],
                  ['Focus',        d.focus],
                ].map(([l, v]) => (
                  <div key={l}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{l}</div>
                    <div style={{ fontSize: 13.5, fontWeight: 600 }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {panel && (
        <SlidePanel title={panel.name} onClose={() => setPanel(null)}>
          <div style={{ marginBottom: 20 }}>
            <div style={{
              width: 56, height: 56, borderRadius: 12,
              background: `${TYPE_COLORS[panel.type] || '#8b949e'}18`,
              border: `1px solid ${TYPE_COLORS[panel.type] || '#8b949e'}33`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22, fontWeight: 700, color: TYPE_COLORS[panel.type] || '#8b949e',
            }}>{panel.name[0]}</div>
            <div style={{ fontSize: 18, fontWeight: 700, marginTop: 12 }}>{panel.name}</div>
            <Badge variant={STATUS_VARIANT[panel.status]} style={{ marginTop: 6 }}>{panel.status}</Badge>
          </div>
          <DetailRow label="Donor ID"      value={panel.id}       mono />
          <DetailRow label="Type"          value={panel.type} />
          <DetailRow label="Contact"       value={panel.contact} />
          <DetailRow label="Email"         value={panel.email} />
          <DetailRow label="Total Donated" value={fmtKES(panel.total)} mono />
          <DetailRow label="Students"      value={panel.students} />
          <DetailRow label="Focus"         value={panel.focus} />
          <DetailRow label="Member Since"  value={panel.since} />
          <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
            <Button variant="primary"   size="sm">Edit</Button>
            <Button variant="secondary" size="sm">View Matches</Button>
            {panel.status === 'active' && <Button variant="danger" size="sm">Deactivate</Button>}
          </div>
        </SlidePanel>
      )}

      {showAdd && (
        <AddDonorModal
          onClose={() => setShowAdd(false)}
          onCreated={(newDonor) => setDonors(prev => [...prev, newDonor])}
        />
      )}
    </div>
  );
}