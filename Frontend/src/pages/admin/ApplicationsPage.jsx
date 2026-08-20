import React, { useState, useMemo } from 'react';
import { Check, X, Flag } from 'lucide-react';
import {
  PageHeader,
  Section,
  Badge,
  Avatar,
  SlidePanel,
  DetailRow,
  Button,
  STATUS_VARIANT,
  SortTh,
} from '../../components/shared';
import { APPLICATIONS, fmtKES, fmtDate } from '../../data/mockData';

const STATUSES = ['all', 'pending', 'review', 'approved', 'rejected'];

export default function ApplicationsPage() {
  const [filter,  setFilter]  = useState('all');
  const [panel,   setPanel]   = useState(null);
  const [sortKey, setSortKey] = useState('submitted');
  const [sortDir, setSortDir] = useState('desc');
  const [actions, setActions] = useState({});

  function onSort(key) {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  }

  const rows = useMemo(() => {
    return APPLICATIONS
      .filter(a => filter === 'all' || a.status === filter)
      .map(a => ({ ...a, status: actions[a.id] || a.status }))
      .sort((a, b) => {
        const av = a[sortKey];
        const bv = b[sortKey];
        const c  = av < bv ? -1 : av > bv ? 1 : 0;
        return sortDir === 'asc' ? c : -c;
      });
  }, [filter, sortKey, sortDir, actions]);

  function act(id, newStatus) {
    setActions(prev => ({ ...prev, [id]: newStatus }));
    if (panel?.id === id) setPanel(p => ({ ...p, status: newStatus }));
  }

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = s === 'all'
      ? APPLICATIONS.length
      : APPLICATIONS.filter(a => (actions[a.id] || a.status) === s).length;
    return acc;
  }, {});

  const currentStatus = panel ? (actions[panel.id] || panel.status) : null;

  return (
    <div>
      <PageHeader
        title="Applications"
        subtitle={`${counts.pending} pending review · ${counts.approved} approved`}
      />

      {/* Filter pills */}
      <div className="filter-pills">
        {STATUSES.map(s => (
          <button
            key={s}
            className={`pill${filter === s ? ' active' : ''}`}
            onClick={() => setFilter(s)}
          >
            {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)} ({counts[s]})
          </button>
        ))}
      </div>

      {/* Table */}
      <Section>
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <SortTh colKey="id"        label="ID"        sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
                <SortTh colKey="student"   label="Student"   sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
                <SortTh colKey="program"   label="Program"   sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
                <SortTh colKey="amount"    label="Amount"    sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
                <SortTh colKey="gpa"       label="GPA"       sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
                <SortTh colKey="status"    label="Status"    sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
                <SortTh colKey="submitted" label="Submitted" sortKey={sortKey} sortDir={sortDir} onSort={onSort} />
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(app => (
                <tr key={app.id} className={panel?.id === app.id ? 'row-selected' : ''}>

                  <td className="tbl-mono" style={{ color: 'var(--accent)' }}>
                    {app.id}
                  </td>

                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <Avatar
                        initials={app.student.split(' ').map(n => n[0]).join('')}
                        size="sm"
                      />
                      <span style={{ fontWeight: 500 }}>{app.student}</span>
                    </div>
                  </td>

                  <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                    {app.program}
                  </td>

                  <td className="tbl-mono">{fmtKES(app.amount)}</td>

                  <td style={{ fontWeight: 600 }}>{app.gpa}</td>

                  <td>
                    <Badge variant={STATUS_VARIANT[app.status]}>
                      {app.status}
                    </Badge>
                  </td>

                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {fmtDate(app.submitted)}
                  </td>

                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {(app.status === 'pending' || app.status === 'review') && (
                        <>
                          <button
                            className="btn btn-ghost btn-sm"
                            title="Approve"
                            onClick={() => act(app.id, 'approved')}
                            style={{ color: 'var(--success)', padding: '4px 8px' }}
                          >
                            <Check size={14} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            title="Flag for review"
                            onClick={() => act(app.id, 'review')}
                            style={{ color: 'var(--warning)', padding: '4px 8px' }}
                          >
                            <Flag size={14} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            title="Reject"
                            onClick={() => act(app.id, 'rejected')}
                            style={{ color: 'var(--danger)', padding: '4px 8px' }}
                          >
                            <X size={14} />
                          </button>
                        </>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => setPanel(app)}>
                        Review
                      </Button>
                    </div>
                  </td>

                </tr>
              ))}

              {rows.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}
                  >
                    No applications match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Slide panel */}
      {panel && (
        <SlidePanel title={`Review — ${panel.id}`} onClose={() => setPanel(null)}>

          <div style={{ marginBottom: 18 }}>
            <Badge variant={STATUS_VARIANT[currentStatus]}>
              {currentStatus}
            </Badge>
          </div>

          <DetailRow label="Applicant"   value={panel.student} />
          <DetailRow label="Program"     value={panel.program} />
          <DetailRow label="Amount"      value={fmtKES(panel.amount)} mono />
          <DetailRow label="Term"        value={panel.term} />
          <DetailRow label="GPA"         value={panel.gpa} mono />
          <DetailRow label="Income Band" value={panel.income} />
          <DetailRow label="Submitted"   value={fmtDate(panel.submitted)} />

          <div style={{ marginTop: 18, marginBottom: 4 }}>
            <div style={{
              fontSize:      11,
              color:         'var(--text-muted)',
              fontWeight:    600,
              textTransform: 'uppercase',
              letterSpacing: '0.07em',
              marginBottom:  8,
            }}>
              Statement of Need
            </div>
            <div style={{
              background:   'var(--surface-2)',
              border:       '1px solid var(--border-subtle)',
              borderRadius: 8,
              padding:      '14px 16px',
              fontSize:     13.5,
              lineHeight:   1.7,
              color:        'var(--text)',
            }}>
              {panel.statement}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
            <Button variant="primary"   size="sm" onClick={() => act(panel.id, 'approved')}>
              <Check size={13} /> Approve
            </Button>
            <Button variant="secondary" size="sm" onClick={() => act(panel.id, 'review')}>
              <Flag size={13} /> Flag
            </Button>
            <Button variant="danger"    size="sm" onClick={() => act(panel.id, 'rejected')}>
              <X size={13} /> Reject
            </Button>
          </div>

        </SlidePanel>
      )}
    </div>
  );
}