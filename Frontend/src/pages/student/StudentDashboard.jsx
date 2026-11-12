import React from 'react';
import { CheckCircle, Clock, ArrowRight, GraduationCap } from 'lucide-react';
import { PageHeader, Section, Badge, Button, STATUS_VARIANT, Progress } from '../../components/shared';
import { useApp } from '../../context/AppContext';
import { fmtKES } from '../../data/mockData';
import { getFirstName } from "../../utils/getFirstName";

const MY_APPS = [
  { id: 'APP-201', term: 'Semester 1 2026', amount: 45000, status: 'approved',  matched: 'TechFund Kenya' },
  { id: 'APP-187', term: 'Semester 2 2025', amount: 45000, status: 'completed', matched: 'Alumni Circle'  },
];

const DOCS = [
  { name: 'Admission Letter',     status: 'verified' },
  { name: 'Fee Structure 2026',   status: 'verified' },
  { name: 'Income Declaration',   status: 'pending'  },
  { name: 'National ID Copy',     status: 'verified' },
];

const verifiedCount = DOCS.filter(d => d.status === 'verified').length;

export default function StudentDashboard() {
  const { currentUser, navigate } = useApp();

  return (
    <div>
      <PageHeader
      title={`Welcome, ${getFirstName(currentUser)}`}
      subtitle={[
  currentUser?.profile?.course,
  currentUser?.profile?.year_of_study ? `Year ${currentUser.profile.year_of_study}` : null,
  currentUser?.profile?.gpa ? `GPA ${currentUser.profile.gpa}` : null,
].filter(Boolean).join(' · ')}
      />

      {/* Funding banner — amber identity */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(245,158,11,0.14), rgba(245,158,11,0.04))',
        border: '1px solid rgba(245,158,11,0.30)',
        borderRadius: 'var(--radius-lg)',
        padding: '22px 26px',
        marginBottom: 24,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 16,
      }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>
            Active Funding
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, fontFamily: 'var(--font-mono)', marginBottom: 4 }}>
            {fmtKES(45000)}
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
            Semester 1 2026 · Sponsored by <strong style={{ color: 'var(--text)' }}>TechFund Kenya</strong>
          </div>
        </div>
        <Button variant="primary" onClick={() => navigate('apply')}>
          Apply for Next Semester <ArrowRight size={14} />
        </Button>
      </div>

      <div className="grid-2 mb-6">
        <Section title="My Applications" actions={<Button variant="ghost" size="sm" onClick={() => navigate('myapps')}>View all</Button>}>
          {MY_APPS.map(app => (
            <div key={app.id} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '13px 0', borderBottom: '1px solid var(--border-subtle)',
            }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{app.term}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 2 }}>
                  {fmtKES(app.amount)} · {app.matched}
                </div>
              </div>
              <Badge variant={STATUS_VARIANT[app.status]}>{app.status}</Badge>
            </div>
          ))}
          <Button variant="ghost" size="sm" style={{ marginTop: 12 }} onClick={() => navigate('apply')}>
            + Start new application
          </Button>
        </Section>

        <Section title="Required Documents" subtitle={`${verifiedCount} of ${DOCS.length} verified`}>
          <Progress value={verifiedCount} max={DOCS.length} />
          <div style={{ marginTop: 16 }}>
            {DOCS.map(doc => (
              <div key={doc.name} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 0', borderBottom: '1px solid var(--border-subtle)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  {doc.status === 'verified'
                    ? <CheckCircle size={15} color="var(--success)" />
                    : <Clock size={15} color="var(--warning)" />}
                  <span style={{ fontSize: 13 }}>{doc.name}</span>
                </div>
                <Badge variant={doc.status === 'verified' ? 'success' : 'warning'}>{doc.status}</Badge>
              </div>
            ))}
          </div>
        </Section>
      </div>

            <Section title="Academic Snapshot">
        <div className="grid-3">
          {[
            { label: 'Program', value: currentUser?.profile?.course || '—' },
            { label: 'GPA',     value: currentUser?.profile?.gpa || '—' },
            { label: 'Year',    value: currentUser?.profile?.year_of_study ? `Year ${currentUser.profile.year_of_study}` : '—' },
          ].map(({ label, value }) => (
            <div key={label} style={{ background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)', padding: '14px 16px' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>{label}</div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{value}</div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
