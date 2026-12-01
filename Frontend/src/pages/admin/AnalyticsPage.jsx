import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { PageHeader, Section, Tabs, StatCard } from '../../components/shared';
import { fmtKES } from '../../utils/format';
import { api } from '../../services/api';

const PIE_COLORS = ['#6366f1', '#f59e0b', '#10b981', '#58a6ff', '#f85149', '#8b949e'];
const TABS = ['Overview', 'Applications', 'Donors', 'Disbursements'];
const APPROVED = ['approved', 'partially_approved'];

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#21262d', border: '1px solid #30363d', borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
      {label && <div style={{ fontWeight: 600, marginBottom: 5, color: '#e6edf3' }}>{label}</div>}
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color || p.fill, display: 'flex', justifyContent: 'space-between', gap: 14 }}>
          <span>{p.name}</span><span style={{ fontWeight: 700 }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
};

function pickList(r) {
  if (r.status !== 'fulfilled') return [];
  const d = r.value?.data;
  if (Array.isArray(d)) return d;
  if (d && typeof d === 'object') {
    const arr = Object.values(d).find(Array.isArray);
    if (arr) return arr;
  }
  return [];
}

function monthKey(d) {
  const dt = new Date(d);
  if (!d || isNaN(dt.getTime())) return null;
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

function monthLabel(k) {
  const [y, m] = k.split('-');
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });
}

function countBy(items, fn) {
  const map = {};
  items.forEach(i => { const k = fn(i); map[k] = (map[k] || 0) + 1; });
  return Object.entries(map).map(([name, value]) => ({ name, value }));
}

function typeLabel(t) {
  if (!t) return 'Individual';
  const s = String(t).replace(/_/g, ' ');
  if (s.toLowerCase() === 'ngo') return 'NGO';
  return s.replace(/\b\w/g, c => c.toUpperCase());
}
function NoData({ text }) {
  return (
    <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>{text}</div>
  );
}

export default function AnalyticsPage() {
  const [tab, setTab] = useState('Overview');
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [donors, setDonors] = useState([]);
  const [apps, setApps] = useState([]);
  const [donations, setDonations] = useState([]);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    const r = await Promise.allSettled([
      api.get('/students?limit=100'),
      api.get('/donors?limit=100'),
      api.get('/applications?limit=100'),
      api.get('/donations?limit=100'),
    ]);
    setStudents(pickList(r[0]));
    setDonors(pickList(r[1]));
    setApps(pickList(r[2]));
    setDonations(pickList(r[3]));
    setLoading(false);
  }

  const approvedCount = apps.filter(a => APPROVED.includes(String(a.status).toLowerCase())).length;
  const approvalRate = apps.length ? `${Math.round((approvedCount / apps.length) * 100)}%` : '—';
  const completedDonations = donations.filter(t => String(t.payment_status).toLowerCase() === 'completed');

  const totalDisbursed = completedDonations.reduce((s, t) => s + Number(t.amount || 0), 0);
  const byStatus = useMemo(
    () => countBy(apps, a => String(a.status || 'pending').toLowerCase()),
    [apps]
  );

  const byProgram = useMemo(
    () => countBy(students, s => s.course || s.program || 'Not set').sort((a, b) => b.value - a.value).slice(0, 8),
    [students]
  );

  const byDonorType = useMemo(
    () => countBy(donors, d => typeLabel(d.organization_type)),
    [donors]
  );

  const appsByMonth = useMemo(() => {
    const map = {};
    apps.forEach(a => {
      const k = monthKey(a.created_at || a.submitted_at);
      if (!k) return;
      map[k] = map[k] || { applications: 0, approved: 0 };
      map[k].applications += 1;
      if (APPROVED.includes(String(a.status).toLowerCase())) map[k].approved += 1;
    });
    return Object.keys(map).sort().map(k => ({ month: monthLabel(k), ...map[k] }));
  }, [apps]);

  const disbByMonth = useMemo(() => {
    const map = {};
        completedDonations.forEach(t => {
      const k = monthKey(t.payment_date || t.created_at);
      if (!k) return;
      map[k] = (map[k] || 0) + Number(t.amount || 0);
    });
    return Object.keys(map).sort().map(k => ({ month: monthLabel(k), amount: map[k] }));
  }, [donations]);

  const axis = { fill: '#8b949e', fontSize: 11 };

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Live platform metrics from real records" />

      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {loading && <NoData text="Loading analytics…" />}

      {!loading && tab === 'Overview' && (
        <>
          <div className="stat-grid mb-6">
            <StatCard label="Approval Rate"        value={approvalRate} />
            <StatCard label="Total Applications"   value={String(apps.length)} />
            <StatCard label="Registered Students"  value={String(students.length)} />
            <StatCard label="Registered Donors"    value={String(donors.length)} />
          </div>
          <div className="grid-2 mb-6">
            <Section title="Applications by Status">
              {byStatus.length === 0 ? <NoData text="No applications yet." /> : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={byStatus} barSize={28}>
                    <CartesianGrid stroke="#21262d" vertical={false} />
                    <XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={axis} axisLine={false} tickLine={false} />
                    <Tooltip content={<TT />} />
                    <Bar dataKey="value" name="Applications" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Section>
            <Section title="Students by Program">
              {byProgram.length === 0 ? <NoData text="No students yet." /> : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={byProgram} layout="vertical" barSize={12}>
                    <CartesianGrid stroke="#21262d" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={axis} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" tick={axis} axisLine={false} tickLine={false} width={110} />
                    <Tooltip content={<TT />} />
                    <Bar dataKey="value" name="Students" fill="#6366f1" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Section>
          </div>
        </>
      )}

      {!loading && tab === 'Applications' && (
        <Section title="Applications per Month">
          {appsByMonth.length === 0 ? <NoData text="No applications yet." /> : (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={appsByMonth} barGap={4} barSize={14}>
                <CartesianGrid stroke="#21262d" vertical={false} />
                <XAxis dataKey="month" tick={axis} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={axis} axisLine={false} tickLine={false} />
                <Tooltip content={<TT />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="applications" name="Submitted" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="approved" name="Approved" fill="#3fb950" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Section>
      )}

      {!loading && tab === 'Donors' && (
        <div className="grid-2">
          <Section title="Donor Type Breakdown">
            {byDonorType.length === 0 ? <NoData text="No donors yet." /> : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={byDonorType} cx="50%" cy="50%" innerRadius={70} outerRadius={110} dataKey="value" nameKey="name" paddingAngle={3}>
                    {byDonorType.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Tooltip content={<TT />} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Section>
          <Section title="Donor Type Details">
            {byDonorType.length === 0 ? <NoData text="No donors yet." /> : byDonorType.map((d, i) => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: PIE_COLORS[i % PIE_COLORS.length], flexShrink: 0 }} />
                <span style={{ fontSize: 13, flex: 1 }}>{d.name}</span>
                <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{d.value}</span>
              </div>
            ))}
          </Section>
        </div>
      )}

      {!loading && tab === 'Disbursements' && (
        <Section title="Monthly Donations" subtitle={`Total: ${fmtKES(totalDisbursed)}`}>
          {disbByMonth.length === 0 ? <NoData text="No payments recorded yet." /> : (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={disbByMonth} barSize={24}>
                <CartesianGrid stroke="#21262d" vertical={false} />
                <XAxis dataKey="month" tick={axis} axisLine={false} tickLine={false} />
                <YAxis tick={axis} axisLine={false} tickLine={false} />
                <Tooltip content={<TT />} />
                <Bar dataKey="amount" name="KES" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Section>
      )}
    </div>
  );
}