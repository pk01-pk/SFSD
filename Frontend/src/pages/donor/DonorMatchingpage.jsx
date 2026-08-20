import React, { useState } from 'react';
import { Heart, X, GraduationCap } from 'lucide-react';
import { PageHeader, Section, Button, EmptyState, Avatar } from '../../components/shared';
import { fmtKES } from '../../data/mockData';

const SUGGESTED = [
  { id: 'M-003', name: 'Felix Otieno',  program: 'Computer Science, Y2',   gpa: 3.4, need: 40000, match: 94, story: 'Orphaned at 16, raised by grandmother. Won national coding competition.' },
  { id: 'M-005', name: 'Grace Achieng', program: 'Pharmacy, Y5',           gpa: 3.6, need: 55000, match: 88, story: 'Final-year student with excellent clinical placement reviews.' },
  { id: 'M-008', name: 'Hassan Omar',   program: 'Civil Engineering, Y2',  gpa: 3.3, need: 35000, match: 82, story: 'First-generation university student, top of his cohort.' },
];

function MatchScore({ score }) {
  const color = score >= 90 ? '#10b981' : score >= 80 ? '#f59e0b' : '#8b949e';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
      <svg width="48" height="48" viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="19" fill="none" stroke="#21262d" strokeWidth="5" />
        <circle cx="24" cy="24" r="19" fill="none" stroke={color} strokeWidth="5"
          strokeDasharray={`${(score / 100) * 119} 119`} strokeLinecap="round"
          transform="rotate(-90 24 24)" />
        <text x="24" y="28" textAnchor="middle" fill={color} fontSize="12" fontWeight="700" fontFamily="DM Mono, monospace">{score}</text>
      </svg>
    </div>
  );
}

export default function DonorMatchingPage() {
  const [pledged,  setPledged]  = useState(new Set());
  const [declined, setDeclined] = useState(new Set());

  const visible = SUGGESTED.filter(s => !pledged.has(s.id) && !declined.has(s.id));

  return (
    <div>
      <PageHeader
        title="Student Matches"
        subtitle="Students matched to your giving focus and past pledges"
      />

      {visible.length === 0 ? (
        <Section>
          <EmptyState
            icon={<GraduationCap size={24} />}
            title="No more matches right now"
            description="You've reviewed every suggested student. Check back soon — new matches appear as applications come in."
            action={<Button variant="secondary" size="sm" onClick={() => { setPledged(new Set()); setDeclined(new Set()); }}>Reset Matches</Button>}
          />
        </Section>
      ) : (
        <div className="grid-3">
          {visible.map(s => (
            <div key={s.id} className="card-accent" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar initials={s.name.split(' ').map(n => n[0]).join('')} size="lg" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14.5 }}>{s.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.program}</div>
                </div>
                <MatchScore score={s.match} />
              </div>

              <p style={{ fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.6 }}>{s.story}</p>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>GPA</div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{s.gpa}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>Needs</div>
                  <div style={{ fontWeight: 700, fontSize: 14, fontFamily: 'var(--font-mono)' }}>{fmtKES(s.need)}</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <Button variant="primary" size="sm" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setPledged(p => new Set([...p, s.id]))}>
                  <Heart size={13} /> Pledge
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setDeclined(d => new Set([...d, s.id]))}>
                  <X size={13} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {pledged.size > 0 && (
        <Section title="Your New Pledges" style={{ marginTop: 24 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {SUGGESTED.filter(s => pledged.has(s.id)).map(s => (
              <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--accent-dim)', borderRadius: 8, border: '1px solid var(--accent-border)' }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{s.name}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent)' }}>{fmtKES(s.need)}</span>
              </div>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}
