import React, { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { PageHeader, Section, Badge, Button } from '../../components/shared';
import { useApp } from '../../context/AppContext';
import { fmtKES } from '../../utils/format';
import { getFirstName } from '../../utils/getFirstName';
import { api } from '../../services/api';
import NotificationsPanel from '../../components/NotificationsPanel.jsx';

const VARIANT = {
  pending: 'warning',
  under_review: 'info',
  approved: 'success',
  partially_approved: 'success',
  rejected: 'danger',
  cancelled: 'info',
};

const label = (s) => String(s || '').replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase());

function pickList(r) {
  if (!r || r.status !== 'fulfilled') return [];
  const d = r.value?.data;
  return Array.isArray(d) ? d : [];
}

export default function StudentDashboard() {
  const { currentUser, navigate } = useApp();
  const [apps, setApps] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    const r = await Promise.allSettled([
      api.get('/applications?limit=100'),
      api.get('/donations?limit=100'),
    ]);
    setApps(pickList(r[0]));
    setDonations(pickList(r[1]));
    setLoading(false);
  }

  const approvedApps = apps.filter(a => ['approved', 'partially_approved'].includes(a.status));
  const approvedTotal = approvedApps.reduce((s, a) => s + Number(a.amount_approved || 0), 0);
  const received = donations
    .filter(d => d.payment_status === 'completed')
    .reduce((s, d) => s + Number(d.amount || 0), 0);

  const profile = currentUser?.profile || {};

  return (
    <div>
      <PageHeader
        title={`Welcome, ${getFirstName(currentUser)}`}
        subtitle={[
          profile.course,
          profile.year_of_study ? `Year ${profile.year_of_study}` : null,
          profile.gpa ? `GPA ${profile.gpa}` : null,
        ].filter(Boolean).join(' · ')}
      />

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
            Funding Received
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, fontFamily: 'var(--font-mono)', marginBottom: 4 }}>
            {loading ? '…' : fmtKES(received)}
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
            {loading
              ? 'Loading…'
              : apps.length === 0
              ? 'You have not submitted an application yet.'
              : `${approvedApps.length} approved application${approvedApps.length === 1 ? '' : 's'} · ${fmtKES(approvedTotal)} approved`}
          </div>
        </div>
        <Button variant="primary" onClick={() => navigate('apply')}>
          Apply for Funding <ArrowRight size={14} />
        </Button>
      </div>

           <NotificationsPanel />

      <div className="grid-2 mb-6">
        <Section
          title="My Applications"
          actions={<Button variant="ghost" size="sm" onClick={() => navigate('myapps')}>View all</Button>}
        >
          {loading && <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading…</div>}
          {!loading && apps.length === 0 && (
            <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: '8px 0' }}>
              No applications yet. Start one to request fee support.
            </div>
          )}
          {apps.slice(0, 5).map(app => (
            <div key={app.id} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '13px 0', borderBottom: '1px solid var(--border-subtle)',
            }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13.5 }}>{app.title}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 2 }}>
                  {fmtKES(app.amount_requested)} · {[app.academic_year, app.semester].filter(Boolean).join(' · ')}
                </div>
              </div>
              <Badge variant={VARIANT[app.status] || 'info'}>{label(app.status)}</Badge>
            </div>
          ))}
          <Button variant="ghost" size="sm" style={{ marginTop: 12 }} onClick={() => navigate('apply')}>
            + Start new application
          </Button>
        </Section>

        <Section title="Academic Snapshot">
          <div className="grid-3">
            {[
              { label: 'Program', value: profile.course || '—' },
              { label: 'GPA',     value: profile.gpa || '—' },
              { label: 'Year',    value: profile.year_of_study ? `Year ${profile.year_of_study}` : '—' },
            ].map(({ label: l, value }) => (
              <div key={l} style={{ background: 'var(--surface-2)', borderRadius: 'var(--radius-sm)', padding: '14px 16px' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>{l}</div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{value}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 14 }}>
            <Button variant="ghost" size="sm" onClick={() => navigate('profile')}>Update my details</Button>
          </div>
        </Section>
      </div>
    </div>
  );
}