import React, { useState } from 'react';
import { Download, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { PageHeader, Section, Badge, Button, STATUS_VARIANT } from '../../components/shared';
import { useApp } from '../../context/AppContext';
import { TRANSACTIONS, fmtKES, fmtDate } from '../../data/mockData';

const STUDENT_TXN = [
  { id: 'TXN-001', date: '2026-06-12', desc: 'Fee Disbursement — Semester 1 2026', amount: 45000, type: 'credit', status: 'completed', ref: 'APP-001' },
  { id: 'TXN-002', date: '2026-01-08', desc: 'Fee Disbursement — Semester 2 2025', amount: 45000, type: 'credit', status: 'completed', ref: 'APP-187' },
];

const DONOR_TXN = [
  { id: 'TXN-D01', date: '2026-06-10', desc: 'Pledge — Q2 2026 · Amara Kamau',  amount: 45000, type: 'debit', status: 'completed', ref: 'DON-003' },
  { id: 'TXN-D02', date: '2026-01-05', desc: 'Pledge — Q1 2026 · Brian Mwangi', amount: 45000, type: 'debit', status: 'completed', ref: 'DON-003' },
  { id: 'TXN-D03', date: '2025-09-01', desc: 'Pledge — Q3 2025 · Cynthia Ouma', amount: 30000, type: 'debit', status: 'completed', ref: 'DON-003' },
];

export default function PaymentsPage() {
  const { currentUser } = useApp();
  const role = currentUser?.role;

  const txns  = role === 'student' ? STUDENT_TXN : role === 'donor' ? DONOR_TXN : TRANSACTIONS;
  const title = role === 'student' ? 'My Disbursements' : role === 'donor' ? 'Giving History' : 'Payments & Transactions';
  const sub   = role === 'student'
    ? `${STUDENT_TXN.length} disbursements received`
    : role === 'donor'
    ? `${fmtKES(DONOR_TXN.reduce((s, t) => s + t.amount, 0))} total given`
    : `${TRANSACTIONS.length} transactions`;

  const [filter, setFilter] = useState('all');
  const rows = filter === 'all' ? txns : txns.filter(t => t.type === filter);

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={sub}
        actions={<Button variant="secondary" size="sm"><Download size={13} />Export CSV</Button>}
      />

      {/* Summary cards for student/donor */}
      {role === 'student' && (
        <div className="stat-grid mb-6" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
          {[
            ['Total Received', fmtKES(90000)],
            ['Active Funding', fmtKES(45000)],
            ['Semesters Funded', '2'],
          ].map(([l, v]) => (
            <div key={l} className="stat-card">
              <div className="stat-label">{l}</div>
              <div className="stat-value" style={{ fontSize: 22 }}>{v}</div>
            </div>
          ))}
        </div>
      )}

      {role === 'donor' && (
        <div className="stat-grid mb-6" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
          {[
            ['Total Donated',     fmtKES(120000)],
            ['Students Helped',   '3'],
            ['Years Giving',      '2'],
          ].map(([l, v]) => (
            <div key={l} className="stat-card">
              <div className="stat-label">{l}</div>
              <div className="stat-value" style={{ fontSize: 22 }}>{v}</div>
            </div>
          ))}
        </div>
      )}

      {/* Type filter */}
      <div className="filter-pills">
        {['all', 'credit', 'debit'].map(f => (
          <button key={f} className={`pill${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : f === 'credit' ? (role === 'donor' ? 'Received' : 'Disbursements') : (role === 'donor' ? 'Pledges' : 'Deductions')}
          </button>
        ))}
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
              {rows.map(t => (
                <tr key={t.id}>
                  <td className="tbl-mono" style={{ color: 'var(--accent)' }}>{t.id}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{fmtDate(t.date)}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{
                        width: 24, height: 24, borderRadius: '50%',
                        background: t.type === 'credit' ? 'rgba(63,185,80,0.12)' : 'rgba(248,81,73,0.10)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: t.type === 'credit' ? '#3fb950' : '#f85149',
                        flexShrink: 0,
                      }}>
                        {t.type === 'credit' ? <ArrowDownLeft size={12} /> : <ArrowUpRight size={12} />}
                      </div>
                      <span style={{ fontSize: 13 }}>{t.desc}</span>
                    </div>
                  </td>
                  <td style={{
                    textAlign: 'right',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    fontSize: 13,
                    color: t.type === 'credit' ? '#3fb950' : 'var(--text)',
                  }}>
                    {t.type === 'credit' ? '+' : '−'}{Number(t.amount).toLocaleString()}
                  </td>
                  {role === 'admin' && <td className="tbl-mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.ref}</td>}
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
