import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { PageHeader, Badge, SlidePanel, DetailRow, Button, STATUS_VARIANT } from '../../components/shared';
import { useApp } from '../../context/AppContext';
import { fmtKES, fmtDate } from '../../data/mockData';

const MY_APPLICATIONS = [
  { id: 'APP-201', term: 'Semester 1 2026', program: 'Computer Science Y3', amount: 45000, status: 'approved',  matched: 'TechFund Kenya',  submitted: '2026-05-20', gpa: 3.8, statement: 'Single-parent household. Excelling academically despite financial hardship.' },
  { id: 'APP-187', term: 'Semester 2 2025', program: 'Computer Science Y2', amount: 45000, status: 'completed', matched: 'Alumni Circle',   submitted: '2025-11-02', gpa: 3.7, statement: 'Requested support to continue studies after family income disruption.' },
  { id: 'APP-150', term: 'Semester 1 2025', program: 'Computer Science Y2', amount: 40000, status: 'rejected',  matched: '—',               submitted: '2025-05-15', gpa: 3.6, statement: 'Initial application — did not meet income threshold at the time.' },
];

export default function MyApplicationsPage() {
  const { navigate } = useApp();
  const [panel, setPanel] = useState(null);

  return (
    <div>
      <PageHeader
        title="My Applications"
        subtitle={`${MY_APPLICATIONS.length} applications submitted`}
        actions={<Button variant="primary" size="sm" onClick={() => navigate('apply')}><Plus size={13} />New Application</Button>}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {MY_APPLICATIONS.map(app => (
          <div
            key={app.id}
            onClick={() => setPanel(app)}
            className="card-accent"
            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <span style={{ fontWeight: 700, fontSize: 14.5 }}>{app.term}</span>
                <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>{app.id}</span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                {fmtKES(app.amount)} requested · Submitted {fmtDate(app.submitted)}
              </div>
            </div>
            <Badge variant={STATUS_VARIANT[app.status]}>{app.status}</Badge>
          </div>
        ))}
      </div>

      {panel && (
        <SlidePanel title={panel.id} onClose={() => setPanel(null)}>
          <div style={{ marginBottom: 18 }}>
            <Badge variant={STATUS_VARIANT[panel.status]}>{panel.status}</Badge>
          </div>
          <DetailRow label="Term"        value={panel.term} />
          <DetailRow label="Program"     value={panel.program} />
          <DetailRow label="Amount"      value={fmtKES(panel.amount)} mono />
          <DetailRow label="GPA"         value={panel.gpa} mono />
          <DetailRow label="Matched With"value={panel.matched} />
          <DetailRow label="Submitted"   value={fmtDate(panel.submitted)} />

          <div style={{ marginTop: 18 }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
              Your Statement
            </div>
            <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border-subtle)', borderRadius: 8, padding: '14px 16px', fontSize: 13.5, lineHeight: 1.7 }}>
              {panel.statement}
            </div>
          </div>
        </SlidePanel>
      )}
    </div>
  );
}
