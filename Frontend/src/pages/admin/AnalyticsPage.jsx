import React, { useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import { PageHeader, Section, Tabs, StatCard } from '../../components/shared';
import { CHART_MONTHLY, DONOR_TYPES } from '../../data/mockData';

const PIE_COLORS = ['#6366f1', '#f59e0b', '#10b981', '#58a6ff'];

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

const PROGRAMS = [
  { prog: 'Computer Science', students: 32 },
  { prog: 'Medicine',         students: 28 },
  { prog: 'Engineering',      students: 24 },
  { prog: 'Law',              students: 18 },
  { prog: 'Business',         students: 14 },
  { prog: 'Pharmacy',         students: 10 },
];

const TABS = ['Overview', 'Applications', 'Donors', 'Disbursements'];

export default function AnalyticsPage() {
  const [tab, setTab] = useState('Overview');

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Platform performance metrics · June 2026" />

      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === 'Overview' && (
        <>
          <div className="stat-grid mb-6">
            <StatCard label="Approval Rate"     value="78%"  delta={5.2}  deltaLabel="vs May" />
            <StatCard label="Avg Processing"    value="3.2d" delta={-8.1} deltaLabel="vs May" />
            <StatCard label="Donor Retention"   value="91%"  delta={1.4}  deltaLabel="vs May" />
            <StatCard label="Disbursement Rate" value="94%"  delta={2.0}  deltaLabel="vs May" />
          </div>
          <div className="grid-2 mb-6">
            <Section title="Applications vs Approvals" subtitle="6 months">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={CHART_MONTHLY} barGap={4} barSize={11}>
                  <CartesianGrid stroke="#21262d" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<TT />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="applications" name="Applications" fill="#6366f1" radius={[4,4,0,0]} />
                  <Bar dataKey="approved"     name="Approved"     fill="#3fb950" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </Section>
            <Section title="Students by Program">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={PROGRAMS} layout="vertical" barSize={12}>
                  <CartesianGrid stroke="#21262d" horizontal={false} />
                  <XAxis type="number" tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="prog" tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} width={110} />
                  <Tooltip content={<TT />} />
                  <Bar dataKey="students" name="Students" fill="#6366f1" radius={[0,4,4,0]} />
                </BarChart>
              </ResponsiveContainer>
            </Section>
          </div>
        </>
      )}

      {tab === 'Applications' && (
        <Section title="Application Volume Trend">
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={CHART_MONTHLY}>
              <CartesianGrid stroke="#21262d" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<TT />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="applications" name="Submitted" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4, strokeWidth: 0 }} />
              <Line type="monotone" dataKey="approved"     name="Approved"  stroke="#3fb950" strokeWidth={2.5} dot={{ fill: '#3fb950', r: 4, strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </Section>
      )}

      {tab === 'Donors' && (
        <div className="grid-2">
          <Section title="Donor Type Breakdown">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={DONOR_TYPES} cx="50%" cy="50%" innerRadius={70} outerRadius={110} dataKey="value" paddingAngle={3}>
                  {DONOR_TYPES.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Tooltip content={<TT />} formatter={v => [`${v}%`]} />
              </PieChart>
            </ResponsiveContainer>
          </Section>
          <Section title="Donor Type Details">
            {DONOR_TYPES.map((d, i) => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: PIE_COLORS[i], flexShrink: 0 }} />
                <span style={{ fontSize: 13, flex: 1 }}>{d.name}</span>
                <div style={{ flex: 2 }}>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${d.value}%`, background: PIE_COLORS[i] }} />
                  </div>
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-mono)', width: 36, textAlign: 'right' }}>{d.value}%</span>
              </div>
            ))}
          </Section>
        </div>
      )}

      {tab === 'Disbursements' && (
        <Section title="Monthly Disbursements" subtitle="KES '000">
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={CHART_MONTHLY}>
              <CartesianGrid stroke="#21262d" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}K`} />
              <Tooltip content={<TT />} formatter={v => [`KES ${v}K`, 'Disbursed']} />
              <Line type="monotone" dataKey="disbursed" name="Disbursed" stroke="#6366f1" strokeWidth={3} dot={{ fill: '#6366f1', r: 5, strokeWidth: 0 }} activeDot={{ r: 7 }} />
            </LineChart>
          </ResponsiveContainer>
        </Section>
      )}
    </div>
  );
}
