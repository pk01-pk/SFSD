import React, { useState, useEffect } from 'react';
import { Check, X, RefreshCw } from 'lucide-react';
import { PageHeader, Section, Button, EmptyState } from '../../components/shared';
import { fmtKES } from '../../utils/format';
import { api } from '../../services/api';

export default function MatchingPage() {
  const [matches,        setMatches]        = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [errorMsg,       setErrorMsg]       = useState('');
  const [processingKey,  setProcessingKey]  = useState(null);
  const [unfunded,       setUnfunded]       = useState(0);

  useEffect(() => {
    loadMatches();
  }, []);

  async function loadMatches() {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.get('/sponsorships/suggested-matches');
      setMatches(res.data || []);
      setUnfunded(Number(res.unfunded || 0));
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }

  function keyOf(m) {
    return `${m.student_id}-${m.donor_id}`;
  }

  async function handleApprove(m) {
    setProcessingKey(keyOf(m));
    setErrorMsg('');
    try {
      await api.post('/sponsorships', {
        donor_id:       m.donor_id,
        student_id:     m.student_id,
        application_id: m.application_id,
        amount:         m.amount,
        academic_year:  m.academic_year,
        semester:       m.semester,
      });
      setMatches(prev => prev.filter(x => keyOf(x) !== keyOf(m)));
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setProcessingKey(null);
    }
  }

  function handleReject(m) {
    setMatches(prev => prev.filter(x => keyOf(x) !== keyOf(m)));
  }

  return (
    <div>
      <PageHeader
        title="Matching Engine"
        subtitle="Review suggested student–donor pairings and approve sponsorships"
        actions={
          <Button variant="primary" size="sm" onClick={loadMatches} disabled={loading}>
            <RefreshCw size={13} /> {loading ? 'Loading...' : 'Re-run Matching'}
          </Button>
        }
      />

      {errorMsg && (
        <div style={{ color: '#f85149', fontSize: 13, marginBottom: 12 }}>{errorMsg}</div>
      )}
            {!loading && unfunded > 0 && (
        <div style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 12 }}>
          {unfunded} approved application{unfunded === 1 ? '' : 's'} cannot be matched yet because no
          donor has enough available confirmed funds.
        </div>
      )}

      <Section
        title="Suggested Matches"
        subtitle={loading ? 'Loading…' : `${matches.length} awaiting review`}
      >
        {loading ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading suggested matches...</div>
        ) : matches.length === 0 ? (
          <EmptyState
            title="No matches to review"
            description="Every approved, unfunded application has been matched, or there are no active donors available right now."
            action={<Button variant="secondary" size="sm" onClick={loadMatches}>Refresh</Button>}
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {matches.map(m => {
              const busy = processingKey === keyOf(m);
              return (
                <div key={keyOf(m)} style={{
                  background:   'var(--surface-2)',
                  border:       '1px solid var(--border)',
                  borderRadius: 'var(--radius)',
                  padding:      '16px 18px',
                  display:      'flex',
                  alignItems:   'center',
                  gap:          20,
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                      <span style={{ fontWeight: 700, fontSize: 14 }}>{m.student_name}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>·</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{m.course || m.institution}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 20, fontSize: 12, color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                      <span>Approved <strong style={{ color: 'var(--text)' }}>{fmtKES(m.amount)}</strong></span>
                      <span>Academic Year <strong style={{ color: 'var(--text)' }}>{m.academic_year}</strong></span>
                      <span>Suggested donor <strong style={{ color: 'var(--accent)' }}>{m.donor_name}</strong></span>
                      <span>Donor available <strong style={{ color: 'var(--text)' }}>{fmtKES(m.donor_available)}</strong></span>
                      {m.donor_org && <span style={{ color: '#8b949e' }}>{m.donor_org}</span>}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    <button
                      className="btn btn-sm"
                      disabled={busy}
                      onClick={() => handleApprove(m)}
                      style={{ background: 'rgba(63,185,80,0.12)', color: '#3fb950', border: '1px solid rgba(63,185,80,0.25)' }}
                    >
                      <Check size={13} /> {busy ? 'Approving...' : 'Approve'}
                    </button>
                    <button
                      className="btn btn-sm"
                      disabled={busy}
                      onClick={() => handleReject(m)}
                      style={{ background: 'rgba(248,81,73,0.10)', color: '#f85149', border: '1px solid rgba(248,81,73,0.22)' }}
                    >
                      <X size={13} /> Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Section>
    </div>
  );
}
