import React, { useState, useEffect } from 'react';
import { Download, ArrowUpRight, ArrowDownLeft, Heart } from 'lucide-react';
import { PageHeader, Section, Badge, Button, Field, Input, Select, Textarea, Checkbox, STATUS_VARIANT } from '../../components/shared';
import { useApp } from '../../context/AppContext';
import { fmtKES, fmtDate } from '../../utils/format';
import { api } from '../../services/api';

const PAYMENT_METHODS = [
  ['bank_transfer', 'Bank transfer'],
  ['mpesa', 'M-Pesa'],
  ['cash', 'Cash'],
];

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

function freshForm() {
  return {
    student_id: '',
    amount: '',
    payment_method: 'bank_transfer',
    transaction_reference: '',
    notes: '',
    is_anonymous: false,
  };
}

export default function PaymentsPage() {
  const { currentUser } = useApp();
  const role = currentUser?.role;

  const [txns, setTxns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(freshForm());
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formOk, setFormOk] = useState('');

  useEffect(() => {
    load();
    if (role === 'donor') loadStudents();
  }, []);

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
      setTxns(
        list
          .map(normalize)
          .sort((a, b) => (b.status === 'pending') - (a.status === 'pending'))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadStudents() {
    try {
      const res = await api.get('/donors/me/students');
      setStudents(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setStudents([]);
    }
  }

  function set(k) {
    return e => setForm(f => ({ ...f, [k]: e.target.value }));
  }

  async function submitDonation() {
    setFormError('');
    setFormOk('');
    if (!(Number(form.amount) >= 1)) {
      setFormError('Please enter the amount you donated.');
      return;
    }
    if (form.payment_method !== 'cash' && !form.transaction_reference.trim()) {
      setFormError('Please enter the transaction reference (the bank or M-Pesa code) so the administrator can verify it.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/donations', {
        student_id: form.student_id ? Number(form.student_id) : null,
        amount: Number(form.amount),
        payment_method: form.payment_method,
        transaction_reference: form.transaction_reference.trim() || null,
        notes: form.notes.trim() || null,
        is_anonymous: form.is_anonymous,
      });
      setForm(freshForm());
      setShowForm(false);
      setFormOk('Donation recorded. It shows as pending until an administrator confirms the payment.');
      load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function updateStatus(id, payment_status) {
    const word = payment_status === 'completed' ? 'confirm' : 'reject';
    if (!window.confirm(`Are you sure you want to ${word} this payment?`)) return;
    try {
      await api.patch(`/donations/${id}/status`, { payment_status });
      setFormOk(`Payment #${id} ${payment_status === 'completed' ? 'confirmed' : 'rejected'}.`);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const title = role === 'student' ? 'My Disbursements' : role === 'donor' ? 'Giving History' : 'Payments & Transactions';
  const totalLabel = role === 'student' ? 'Total Received' : role === 'donor' ? 'Total Given' : 'Total Processed';
  const total = txns.filter(t => t.status === 'completed').reduce((s, t) => s + t.amount, 0);
  const pendingCount = txns.filter(t => t.status === 'pending').length;
  const sign = role === 'student' ? '+' : role === 'donor' ? '−' : '';
  const amountColor = role === 'student' ? '#3fb950' : 'var(--text)';
  const colCount = role === 'admin' ? 7 : 5;

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={loading ? 'Loading…' : `${txns.length} transaction${txns.length === 1 ? '' : 's'}`}
        actions={
          <>
            {role === 'donor' && (
              <Button variant="primary" size="sm" onClick={() => { setShowForm(s => !s); setFormError(''); setFormOk(''); }}>
                <Heart size={13} /> Make a donation
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={() => exportCSV('payments-export.csv', txns)} disabled={txns.length === 0}>
              <Download size={13} />Export CSV
            </Button>
          </>
        }
      />

      {formOk && (
        <div style={{ color: '#3fb950', fontSize: 13, marginBottom: 14 }}>{formOk}</div>
      )}

      {role === 'admin' && pendingCount > 0 && (
        <div style={{
          padding: 14, borderRadius: 10, marginBottom: 16, fontSize: 13,
          background: 'rgba(245,158,11,0.12)', border: '1px solid #f59e0b', color: '#f59e0b',
        }}>
          {pendingCount} donation{pendingCount === 1 ? '' : 's'} awaiting your approval. Check the reference code against your bank or M-Pesa statement, then click Confirm.
        </div>
      )}

      {role === 'donor' && showForm && (
        <Section title="Record a donation" style={{ maxWidth: 600, marginBottom: 20 }}>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 16 }}>
            Pay by bank transfer or M-Pesa first, then record the payment here with its reference code.
            An administrator confirms it once the money has been received.
          </p>

          <Field label="Which student is this for?">
            <Select value={form.student_id} onChange={set('student_id')}>
              <option value="">General donation (no specific student)</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.first_name} {s.last_name}</option>
              ))}
            </Select>
          </Field>

          <div className="field-2col">
            <Field label="Amount (KES)">
              <Input type="number" value={form.amount} onChange={set('amount')} placeholder="e.g. 10000" />
            </Field>
            <Field label="Payment method">
              <Select value={form.payment_method} onChange={set('payment_method')}>
                {PAYMENT_METHODS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </Select>
            </Field>
          </div>

          <Field label="Transaction reference" hint="The bank slip number or M-Pesa confirmation code">
            <Input value={form.transaction_reference} onChange={set('transaction_reference')} placeholder="e.g. QKL3X9ABCD" />
          </Field>

          <Field label="Note (optional)">
            <Textarea value={form.notes} onChange={set('notes')} rows={2} />
          </Field>

          <div style={{ marginBottom: 18 }}>
            <Checkbox
              label="Keep my name hidden from the student"
              checked={form.is_anonymous}
              onChange={e => setForm(f => ({ ...f, is_anonymous: e.target.checked }))}
            />
          </div>

          {formError && <div style={{ color: '#f85149', fontSize: 13, marginBottom: 14 }}>{formError}</div>}

          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="primary" onClick={submitDonation} disabled={submitting}>
              {submitting ? 'Recording…' : 'Record donation'}
            </Button>
            <Button variant="secondary" onClick={() => { setShowForm(false); setFormError(''); }} disabled={submitting}>
              Cancel
            </Button>
          </div>
        </Section>
      )}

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
                {role === 'admin' && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={colCount} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Loading…</td></tr>
              )}
              {!loading && error && (
                <tr><td colSpan={colCount} style={{ textAlign: 'center', padding: 40, color: '#f85149' }}>{error}</td></tr>
              )}
              {!loading && !error && txns.length === 0 && (
                <tr><td colSpan={colCount} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No payments recorded yet.</td></tr>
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
                  {role === 'admin' && (
                    <td>
                      {t.status === 'pending' ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Button variant="primary" size="sm" onClick={() => updateStatus(t.id, 'completed')}>Confirm</Button>
                          <Button variant="secondary" size="sm" onClick={() => updateStatus(t.id, 'failed')}>Reject</Button>
                        </div>
                      ) : '—'}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}