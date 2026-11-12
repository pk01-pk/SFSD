import React from 'react';
import { Heart, Users, TrendingUp, ArrowRight } from 'lucide-react';
import { PageHeader, Section, StatCard, Badge, Avatar, Button, STATUS_VARIANT } from '../../components/shared';
import { useApp } from '../../context/AppContext';
import { fmtKES } from '../../data/mockData';
import { getFirstName } from "../../utils/getFirstName";
const HISTORY = [
  { date: 'Jun 2026', student: 'Amara Kamau',  amount: 45000, status: 'active' },
  { date: 'Jan 2026', student: 'Brian Mwangi', amount: 30000, status: 'completed' },
  { date: 'Sep 2025', student: 'Cynthia Ouma', amount: 45000, status: 'completed' },
];

const SUGGESTIONS = [
  { name: 'Felix Otieno',  program: 'Computer Science, Y2', need: 40000, match: 94 },
  { name: 'Grace Achieng', program: 'Pharmacy, Y5',         need: 55000, match: 88 },
  { name: 'Hassan Omar',   program: 'Civil Engineering, Y2',need: 35000, match: 82 },
];

export default function DonorDashboard() {
  const { currentUser, navigate } = useApp();

  return (
    <div>
      <PageHeader
      title={`Welcome back, ${getFirstName(currentUser)}`}
        subtitle="Your giving is changing lives — here's your impact so far"
      />

      <div className="stat-grid">
        <StatCard label="Total Donated"    value={fmtKES(currentUser?.totalGiven || 120000)} icon={<Heart size={20} />} />
        <StatCard label="Students Helped"  value={currentUser?.studentsHelped || 3}            icon={<Users size={20} />} />
        <StatCard label="Active Pledges"   value="1" delta={0}                                  icon={<TrendingUp size={20} />} />
      </div>

      <div className="grid-2">
        <Section title="Giving History" actions={<Button variant="ghost" size="sm" onClick={() => navigate('payments')}>View all</Button>}>
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Date</th><th>Student</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {HISTORY.map((h, i) => (
                  <tr key={i}>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{h.date}</td>
                    <td style={{ fontWeight: 500 }}>{h.student}</td>
                    <td className="tbl-mono" style={{ fontWeight: 600 }}>{fmtKES(h.amount)}</td>
                    <td><Badge variant={STATUS_VARIANT[h.status]}>{h.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section title="Suggested Matches" subtitle="Students aligned with your giving focus" actions={<Button variant="ghost" size="sm" onClick={() => navigate('matching')}>View all</Button>}>
          {SUGGESTIONS.map((s, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '12px 0', borderBottom: i < SUGGESTIONS.length - 1 ? '1px solid var(--border-subtle)' : 'none',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Avatar initials={s.name.split(' ').map(n => n[0]).join('')} size="sm" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{s.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 11.5 }}>{s.program}</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{fmtKES(s.need)}</div>
                <div style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600 }}>{s.match}% match</div>
              </div>
            </div>
          ))}
          <Button variant="primary" size="sm" style={{ marginTop: 14 }} onClick={() => navigate('matching')}>
            Browse All Matches <ArrowRight size={13} />
          </Button>
        </Section>
      </div>
    </div>
  );
}
