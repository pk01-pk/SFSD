import React, { useState, useEffect } from 'react';
import { GraduationCap } from 'lucide-react';
import { PageHeader, Section, EmptyState, Avatar, Badge } from '../../components/shared';
import { fmtKES, fmtDate } from '../../utils/format';
import { api } from '../../services/api';

export default function DonorMatchingPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/donors/me/students');
      setStudents(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Student Matches"
        subtitle="Students the SFSD team has matched to your giving"
      />

      {loading && (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Loading…</div>
      )}
      {!loading && error && (
        <div style={{ textAlign: 'center', padding: 40, color: '#f85149' }}>{error}</div>
      )}

      {!loading && !error && students.length === 0 && (
        <Section>
          <EmptyState
            icon={<GraduationCap size={24} />}
            title="No matches yet"
            description="When an administrator matches an approved student application to you, the student will appear here."
          />
        </Section>
      )}

      {!loading && !error && students.length > 0 && (
        <div className="grid-3">
          {students.map((s, i) => (
            <div key={`${s.id}-${i}`} className="card-accent" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar initials={`${s.first_name?.[0] || ''}${s.last_name?.[0] || ''}`} size="lg" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14.5 }}>{s.first_name} {s.last_name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.course || '—'}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.institution || ''}</div>
                </div>
                <Badge variant="success">{s.status}</Badge>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderTop: '1px solid var(--border-subtle)' }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>Academic Year</div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{s.academic_year || '—'}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>Sponsored</div>
                  <div style={{ fontWeight: 700, fontSize: 14, fontFamily: 'var(--font-mono)' }}>{fmtKES(s.amount)}</div>
                </div>
              </div>

              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Started {fmtDate(s.start_date)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}