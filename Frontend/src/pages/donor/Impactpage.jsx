import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Heart, GraduationCap, Calendar } from 'lucide-react';
import { PageHeader, Section, StatCard, Avatar } from '../../components/shared';
import { fmtKES } from '../../data/mockData';

const GIVING_TREND = [
  { period: '2023', amount: 30 },
  { period: '2024', amount: 65 },
  { period: '2025', amount: 95 },
  { period: '2026', amount: 120 },
];

const STUDENTS_HELPED = [
  { name: 'Amara Kamau',  outcome: 'Currently funded — Year 3, Computer Science', year: '2026' },
  { name: 'Brian Mwangi', outcome: 'Completed sponsorship — graduated with honors', year: '2025' },
  { name: 'Cynthia Ouma', outcome: 'Completed sponsorship — now in Year 4 Medicine', year: '2025' },
];

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#21262d', border: '1px solid #30363d', borderRadius: 8, padding: '8px 12px', fontSize: 12 }}>
      <div style={{ color: '#e6edf3', fontWeight: 600 }}>{label}</div>
      <div style={{ color: '#10b981', fontWeight: 700 }}>KES {payload[0].value}K</div>
    </div>
  );
};

export default function ImpactPage() {
  return (
    <div>
      <PageHeader title="My Impact" subtitle="A look at the difference your giving has made" />

      <div className="stat-grid">
        <StatCard label="Lifetime Giving"    value={fmtKES(120000)} icon={<Heart size={20} />} />
        <StatCard label="Students Supported" value="3"               icon={<GraduationCap size={20} />} />
        <StatCard label="Years Active"       value="2"               icon={<Calendar size={20} />} />
      </div>

      <Section title="Giving Over Time" subtitle="Cumulative donations by year (KES '000)" style={{ marginBottom: 20 }}>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={GIVING_TREND}>
            <CartesianGrid stroke="#21262d" vertical={false} />
            <XAxis dataKey="period" tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<TT />} />
            <Line type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 5, strokeWidth: 0 }} activeDot={{ r: 7 }} />
          </LineChart>
        </ResponsiveContainer>
      </Section>

      <Section title="Students You've Helped">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {STUDENTS_HELPED.map((s, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '14px 16px', background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)',
            }}>
              <Avatar initials={s.name.split(' ').map(n => n[0]).join('')} size="md" />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{s.name}</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>{s.outcome}</div>
              </div>
              <span style={{ fontSize: 11, color: 'var(--text-faint)', fontFamily: 'var(--font-mono)' }}>{s.year}</span>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
