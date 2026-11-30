import React, { useState, useEffect, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Heart, GraduationCap, Calendar } from 'lucide-react';
import { PageHeader, Section, StatCard, Avatar } from '../../components/shared';
import { fmtKES } from '../../utils/format';
import { api } from '../../services/api';

const TT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#21262d', border: '1px solid #30363d', borderRadius: 8, padding: '8px 12px', fontSize: 12 }}>
      <div style={{ color: '#e6edf3', fontWeight: 600 }}>{label}</div>
      <div style={{ color: '#10b981', fontWeight: 700 }}>{fmtKES(payload[0].value)}</div>
    </div>
  );
};

function pickList(r) {
  if (!r || r.status !== 'fulfilled') return [];
  const d = r.value?.data;
  return Array.isArray(d) ? d : [];
}

export default function ImpactPage() {
  const [me, setMe] = useState(null);
  const [donations, setDonations] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    const r = await Promise.allSettled([
      api.get('/donors/me'),
      api.get('/donations?limit=100'),
      api.get('/donors/me/students'),
    ]);
    setMe(r[0].status === 'fulfilled' ? r[0].value?.data || null : null);
    setDonations(pickList(r[1]));
    setStudents(pickList(r[2]));
    setLoading(false);
  }

  const byYear = useMemo(() => {
    const map = {};
    donations
      .filter(d => d.payment_status === 'completed')
      .forEach(d => {
        const dt = new Date(d.payment_date || d.created_at);
        if (isNaN(dt.getTime())) return;
        const y = String(dt.getFullYear());
        map[y] = (map[y] || 0) + Number(d.amount || 0);
      });
    return Object.keys(map).sort().map(y => ({ period: y, amount: map[y] }));
  }, [donations]);

  const show = (v) => (loading ? '…' : v);

  return (
    <div>
      <PageHeader title="My Impact" subtitle="A look at the difference your giving has made" />

      <div className="stat-grid">
        <StatCard label="Lifetime Giving"    value={show(fmtKES(Number(me?.total_donated || 0)))} icon={<Heart size={20} />} />
        <StatCard label="Students Supported" value={show(String(students.length))}               icon={<GraduationCap size={20} />} />
        <StatCard label="Years Giving"       value={show(String(byYear.length))}                  icon={<Calendar size={20} />} />
      </div>

      <Section title="Giving Over Time" subtitle="Confirmed donations by year" style={{ marginBottom: 20 }}>
        {byYear.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
            {loading ? 'Loading…' : 'No confirmed donations yet.'}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byYear} barSize={32}>
              <CartesianGrid stroke="#21262d" vertical={false} />
              <XAxis dataKey="period" tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<TT />} />
              <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Section>

      <Section title="Students You've Helped">
        {students.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: '8px 0' }}>
            {loading ? 'Loading…' : 'No students have been matched to you yet.'}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {students.map((s, i) => (
              <div key={`${s.id}-${i}`} style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '14px 16px', background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)',
              }}>
                <Avatar initials={`${s.first_name?.[0] || ''}${s.last_name?.[0] || ''}`} size="md" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{s.first_name} {s.last_name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    {[s.course, s.institution].filter(Boolean).join(' · ') || '—'}
                  </div>
                </div>
                <span style={{ fontSize: 11, color: 'var(--text-faint)', fontFamily: 'var(--font-mono)' }}>{s.academic_year}</span>
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}