import React, { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import { PageHeader, Badge, SlidePanel, DetailRow, Button } from '../../components/shared';
import { fmtKES, fmtDate } from '../../utils/format';
import { api } from '../../services/api';

const TYPE_COLORS = { Corporate: '#6366f1', Individual: '#f59e0b', 'Alumni Group': '#58a6ff', NGO: '#10b981' };
const STATUS_V = { active: 'success', pending: 'warning' };

function typeLabel(t) {
  if (!t) return 'Individual';
  const s = String(t).replace(/_/g, ' ');
  if (s.toLowerCase() === 'ngo') return 'NGO';
  return s.replace(/\b\w/g, c => c.toUpperCase());
}

function normalizeDonor(d) {
  const person = `${d.first_name || ''} ${d.last_name || ''}`.trim();
  return {
    id: String(d.id ?? ''),
    name: d.organization || person || (d.email ? d.email.split('@')[0] : 'Unnamed'),
    contact: person || '—',
    type: typeLabel(d.organization_type),
    email: d.email || '',
    phone: d.phone || '',
    total: Number(d.total_donated || 0),
    since: d.created_at || null,
    website: d.website || '',
    bio: d.bio || '',
    status: d.is_active === 0 || d.is_active === false ? 'pending' : 'active',
  };
}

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
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function DonorsPage() {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [panel, setPanel] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadDonors();
  }, []);

  async function loadDonors() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/donors?limit=100');
      const list = Array.isArray(res.data) ? res.data : [];
      setDonors(list.map(normalizeDonor));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const types = ['all', ...Array.from(new Set(donors.map(d => d.type)))];
  const rows = filter === 'all' ? donors : donors.filter(d => d.type === filter);

  function handleExport() {
    exportCSV('donors-export.csv', [
      { label: 'Donor ID',            value: d => d.id },
      { label: 'Name',                value: d => d.name },
      { label: 'Type',                value: d => d.type },
      { label: 'Contact',             value: d => d.contact },
      { label: 'Email',               value: d => d.email },
      { label: 'Phone',               value: d => d.phone },
      { label: 'Total Donated (KES)', value: d => d.total },
      { label: 'Member Since',        value: d => fmtDate(d.since) },
      { label: 'Status',              value: d => d.status },
    ], rows);
  }

  return (
    <div>
      <PageHeader
        title="Donors"
        subtitle={`${donors.length} registered · ${donors.filter(d => d.status === 'active').length} active`}
        actions={
          <Button variant="secondary" size="sm" onClick={handleExport} disabled={rows.length === 0}>
            <Download size={13} />Export
          </Button>
        }
      />

      <div className="filter-pills">
        {types.map(t => (
          <button key={t} className={`pill${filter === t ? ' active' : ''}`} onClick={() => setFilter(t)}>
            {t === 'all' ? `All (${donors.length})` : `${t} (${donors.filter(d => d.type === t).length})`}
          </button>
        ))}
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Loading donors…</div>
      )}
      {!loading && error && (
        <div style={{ textAlign: 'center', padding: 40, color: '#f85149' }}>{error}</div>
      )}
      {!loading && !error && rows.length === 0 && (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
          {donors.length === 0 ? 'No donors have registered yet.' : 'No donors match this filter.'}
        </div>
      )}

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
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-2)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'var(--surface)')}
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
                <Badge variant={STATUS_V[d.status]}>{d.status}</Badge>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
                {[
                  ['Total Given', fmtKES(d.total)],
                  ['Phone', d.phone || '—'],
                  ['Joined', fmtDate(d.since)],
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
            <Badge variant={STATUS_V[panel.status]} style={{ marginTop: 6 }}>{panel.status}</Badge>
          </div>
          <DetailRow label="Donor ID"      value={panel.id} mono />
          <DetailRow label="Type"          value={panel.type} />
          <DetailRow label="Contact"       value={panel.contact} />
          <DetailRow label="Email"         value={panel.email || '—'} />
          <DetailRow label="Phone"         value={panel.phone || '—'} />
          <DetailRow label="Total Donated" value={fmtKES(panel.total)} mono />
          <DetailRow label="Member Since"  value={fmtDate(panel.since)} />
          {panel.website && <DetailRow label="Website" value={panel.website} />}
          {panel.bio && <DetailRow label="About" value={panel.bio} />}
        </SlidePanel>
      )}
    </div>
  );
}