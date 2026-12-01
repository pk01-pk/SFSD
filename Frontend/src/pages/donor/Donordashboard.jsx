import React, { useState, useEffect } from 'react';
import { Heart, Users, TrendingUp, ArrowRight, Wallet } from 'lucide-react';
import { PageHeader, Section, StatCard, Badge, Avatar, Button } from '../../components/shared';
import { useApp } from '../../context/AppContext';
import { fmtKES, fmtDate } from '../../utils/format';
import { getFirstName } from '../../utils/getFirstName';
import { api } from '../../services/api';
import NotificationsPanel from '../../components/NotificationsPanel.jsx';

const PAY_VARIANT = { completed: 'success', pending: 'warning', failed: 'danger', refunded: 'info' };

function pickList(r) {
  if (!r || r.status !== 'fulfilled') return [];
  const d = r.value?.data;
  return Array.isArray(d) ? d : [];
}

export default function DonorDashboard() {
  const { currentUser, navigate } = useApp();
  const [me, setMe] = useState(null);
  const [history, setHistory] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    const r = await Promise.allSettled([
      api.get('/donors/me'),
      api.get('/donations?limit=5'),
      api.get('/donors/me/students'),
    ]);
    setMe(r[0].status === 'fulfilled' ? r[0].value?.data || null : null);
    setHistory(pickList(r[1]));
    setStudents(pickList(r[2]));
    setLoading(false);
  }

  const totalGiven = Number(me?.total_donated || 0);
  const activePledges = Number(me?.stats?.active_sponsorships || 0);
  const allocated = Number(me?.balance?.allocated || 0);
  const available = Number(me?.balance?.available || 0);
  const show = (v) => (loading ? '…' : v);

  return (
    <div>
       <PageHeader
        title={`Welcome back, ${getFirstName(currentUser)}`}
        subtitle="Your giving is changing lives — here's your impact so far"
        actions={
          <Button variant="primary" size="sm" onClick={() => navigate('payments')}>
            <Heart size={13} /> Make a donation
          </Button>
        }
      />

      <div className="stat-grid">
        <StatCard label="Total Donated"   value={show(fmtKES(totalGiven))}      icon={<Heart size={20} />} />
        <StatCard label="Students Helped" value={show(String(students.length))} icon={<Users size={20} />} />
        <StatCard label="Active Pledges"  value={show(String(activePledges))}   icon={<TrendingUp size={20} />} />
        <StatCard label="Allocated to Students" value={show(fmtKES(allocated))} icon={<Users size={20} />} />
        <StatCard label="Available Balance"     value={show(fmtKES(available))} icon={<Wallet size={20} />} />
      </div>

           <NotificationsPanel />

      <div className="grid-2">
        <Section
          title="Giving History"
          actions={<Button variant="ghost" size="sm" onClick={() => navigate('payments')}>View all</Button>}
        >
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr><th>Date</th><th>Student</th><th>Amount</th><th>Status</th></tr>
              </thead>
              <tbody>
                {loading && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>Loading…</td></tr>
                )}
                {!loading && history.length === 0 && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>No donations recorded yet.</td></tr>
                )}
                {history.map(h => (
                  <tr key={h.id}>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{fmtDate(h.payment_date || h.created_at)}</td>
                    <td style={{ fontWeight: 500 }}>{h.student_name || '—'}</td>
                    <td className="tbl-mono" style={{ fontWeight: 600 }}>{fmtKES(h.amount)}</td>
                    <td><Badge variant={PAY_VARIANT[h.payment_status] || 'info'}>{h.payment_status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section
          title="Students You Sponsor"
          subtitle="Students currently matched to you"
          actions={<Button variant="ghost" size="sm" onClick={() => navigate('matching')}>View all</Button>}
        >
          {loading && <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading…</div>}
          {!loading && students.length === 0 && (
            <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: '8px 0' }}>
              No students have been matched to you yet. You will see them here once an administrator approves a match.
            </div>
          )}
          {students.map((s, i) => (
            <div key={`${s.id}-${i}`} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '12px 0', borderBottom: i < students.length - 1 ? '1px solid var(--border-subtle)' : 'none',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Avatar initials={`${s.first_name?.[0] || ''}${s.last_name?.[0] || ''}`} size="sm" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{s.first_name} {s.last_name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 11.5 }}>{s.course || s.institution || '—'}</div>
                </div>
              </div>
              <div className="tbl-mono" style={{ fontSize: 13, fontWeight: 700 }}>{fmtKES(s.amount)}</div>
            </div>
          ))}
          <Button variant="primary" size="sm" style={{ marginTop: 14 }} onClick={() => navigate('matching')}>
            See all matches <ArrowRight size={13} />
          </Button>
        </Section>
      </div>
    </div>
  );
}