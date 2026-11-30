import React, { useState, useEffect } from 'react';
import { Download, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { PageHeader, Section, Badge, Button, STATUS_VARIANT } from '../../components/shared';
import { useApp } from '../../context/AppContext';
import { fmtKES, fmtDate } from '../../utils/format';
import { api } from '../../services/api';

function normalize(t) {
  const who = [t.donor_name, t.student_name].filter(Boolean).join(' → ');
  return {
    id: String(t.id ?? ''),
    date: t.payment_date || t.created_at || null,
    desc: who || t.notes || 'Donation',
    amount: Number(t.amount ?? 0),
    status: String(t.payment_status || 'pending').toLowerCase(),
    ref: t.receipt_number || t.transaction_reference || '',
  };
}

function exportCSV(filename, rows) {
  const esc = (v) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const header = ['ID', 'Date', 'Description', 'Amount (KES)', 'Reference', 'Status'];
  const lines = rows.map(t => [t.id, fmtDate(t.date), t.desc, t.amount, t.ref, t.status].map(esc).join(','));
  const csv = [header.join(','), ...lines].join('\n');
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

export default function PaymentsPage() {
  const { currentUser } = useApp();
  const role = currentUser?.role;

  const [txns, setTxns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/donations?limit=100');
      let list = [];
      if (Array.isArray(res.data)) list = res.data;
      else if (res.data && typeof res.data === 'object') {
        list = Object.values(res.data).find(Array.isArray) || [];
      }
      setTxns(list.map(normalize));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const title = role === 'student' ? 'My Disbursements' : role === 'donor' ? 'Giving History' : 'Payments & Transactions';
  const totalLabel = role === 'student' ? 'Total Received' : role === 'donor' ? 'Total Given' : 'Total Processed';
  const total = txns.filter(t => t.status === 'completed').reduce((s, t) => s + t.amount, 0);
  const sign = role === 'student' ? '+' : role === 'donor' ? '−' : '';
  const amountColor = role === 'student' ? '#3fb950' : 'var(--text)';

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={loading ? 'Loading…' : `${txns.length} transaction${txns.length === 1 ? '' : 's'}`}
        actions={
          <Button variant="secondary" size="sm" onClick={() => exportCSV('payments-export.csv', txns)} disabled={txns.length === 0}>
            <Download size={13} />Export CSV
          </Button>
        }
      />

      <div className="stat-grid mb-6" style={{ gridTemplateColumns: 'repeat(2,1fr)' }}>
        <div className="stat-card">
          <div className="stat-label">{totalLabel}</div>
          <div className="stat-value" style={{ fontSize: 22 }}>{fmtKES(total)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Transactions</div>
          <div className="stat-value" style={{ fontSize: 22 }}>{txns.length}</div>
        </div>
      </div>

      <Section>
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>ID</th>
                <th>Date</th>
                <th>Description</th>
                <th style={{ textAlign: 'right' }}>Amount (KES)</th>
                {role === 'admin' && <th>Ref</th>}
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Loading…</td></tr>
              )}
              {!loading && error && (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: '#f85149' }}>{error}</td></tr>
              )}
              {!loading && !error && txns.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No payments recorded yet.</td></tr>
              )}
              {txns.map(t => (
                <tr key={t.id}>
                  <td className="tbl-mono" style={{ color: 'var(--accent)' }}>#{t.id}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{fmtDate(t.date)}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{
                        width: 24, height: 24, borderRadius: '50%',
                        background: role === 'student' ? 'rgba(63,185,80,0.12)' : 'rgba(99,102,241,0.12)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: role === 'student' ? '#3fb950' : '#6366f1',
                        flexShrink: 0,
                      }}>
                        {role === 'student' ? <ArrowDownLeft size={12} /> : <ArrowUpRight size={12} />}
                      </div>
                      <span style={{ fontSize: 13 }}>{t.desc}</span>
                    </div>
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 13, color: amountColor }}>
                    {sign}{Number(t.amount).toLocaleString()}
                  </td>
                  {role === 'admin' && <td className="tbl-mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.ref || '—'}</td>}
                  <td><Badge variant={STATUS_VARIANT[t.status]}>{t.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}