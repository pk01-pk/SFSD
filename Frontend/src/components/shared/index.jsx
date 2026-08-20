import React from 'react';

// ── Button ───────────────────────────────────────────────
export function Button({ children, variant = 'primary', size = '', onClick, disabled, type = 'button', className = '', style }) {
  const cls = ['btn', `btn-${variant}`, size && `btn-${size}`, className].filter(Boolean).join(' ');
  return <button type={type} className={cls} onClick={onClick} disabled={disabled} style={style}>{children}</button>;
}

// ── Badge ────────────────────────────────────────────────
export function Badge({ children, variant = 'muted' }) {
  return <span className={`badge badge-${variant}`}>{children}</span>;
}

// ── Avatar ───────────────────────────────────────────────
export function Avatar({ initials, size = 'md' }) {
  return <div className={`avatar avatar-${size}`}>{initials}</div>;
}

// ── Card ─────────────────────────────────────────────────
export function Card({ children, accent, className = '', style }) {
  return (
    <div className={`${accent ? 'card-accent' : 'card'} ${className}`} style={style}>
      {children}
    </div>
  );
}

// ── StatCard ─────────────────────────────────────────────
export function StatCard({ label, value, delta, deltaLabel, icon }) {
  const pos = delta === undefined ? null : delta >= 0;
  return (
    <div className="stat-card">
      {icon && <div className="stat-icon">{icon}</div>}
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {delta !== undefined && (
        <div className="stat-delta" style={{ color: pos ? 'var(--success)' : 'var(--danger)' }}>
          <span>{pos ? '▲' : '▼'}</span>
          <span>{Math.abs(delta)}% {deltaLabel}</span>
        </div>
      )}
    </div>
  );
}

// ── PageHeader ───────────────────────────────────────────
export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="page-header">
      <div className="page-header-left">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </div>
  );
}

// ── Section card wrapper ──────────────────────────────────
export function Section({ title, subtitle, actions, children, accent, style }) {
  return (
    <Card accent={accent} style={style}>
      {(title || actions) && (
        <div className="card-header">
          <div>
            <div className="card-title">{title}</div>
            {subtitle && <div className="card-subtitle">{subtitle}</div>}
          </div>
          {actions && <div style={{ display: 'flex', gap: 8 }}>{actions}</div>}
        </div>
      )}
      {children}
    </Card>
  );
}

// ── Field ────────────────────────────────────────────────
export function Field({ label, hint, error, children }) {
  return (
    <div className="field">
      {label && <label className="field-label">{label}</label>}
      {children}
      {hint  && !error && <div className="field-hint">{hint}</div>}
      {error && <div className="field-error">{error}</div>}
    </div>
  );
}

export function Input(props)    { return <input    className="field-input"    {...props} />; }
export function Select({ children, ...props }) { return <select className="field-select" {...props}>{children}</select>; }
export function Textarea(props) { return <textarea className="field-textarea" {...props} />; }

export function Checkbox({ label, ...props }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 9, cursor: 'pointer', fontSize: 13.5 }}>
      <input type="checkbox" style={{ accentColor: 'var(--accent)', width: 15, height: 15, cursor: 'pointer' }} {...props} />
      {label}
    </label>
  );
}

// ── Slide Panel ──────────────────────────────────────────
export function SlidePanel({ title, onClose, children }) {
  return (
    <>
      <div className="panel-overlay" onClick={onClose} />
      <div className="slide-panel">
        <div className="panel-header">
          <div className="panel-title">{title}</div>
          <button className="icon-btn" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
        {children}
      </div>
    </>
  );
}

// ── Detail Row (inside panels) ────────────────────────────
export function DetailRow({ label, value, mono }) {
  return (
    <div style={{ display: 'flex', padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}>
      <span style={{ width: 130, flexShrink: 0, fontSize: 12, color: 'var(--text-muted)', fontWeight: 500, paddingTop: 1 }}>{label}</span>
      <span style={{ fontSize: 13.5, fontFamily: mono ? 'var(--font-mono)' : undefined }}>{value}</span>
    </div>
  );
}

// ── Tabs ─────────────────────────────────────────────────
export function Tabs({ tabs, active, onChange }) {
  return (
    <div className="tabs">
      {tabs.map(t => (
        <button key={t} className={`tab${active === t ? ' active' : ''}`} onClick={() => onChange(t)}>{t}</button>
      ))}
    </div>
  );
}

// ── Empty State ──────────────────────────────────────────
export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="empty-state">
      {icon && <div className="empty-state-icon">{icon}</div>}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

// ── Toast ────────────────────────────────────────────────
export function Toast({ message, icon }) {
  return (
    <div className="toast">
      {icon && icon}
      {message}
    </div>
  );
}

// ── Progress Bar ─────────────────────────────────────────
export function Progress({ value, max = 100 }) {
  return (
    <div className="progress-bar">
      <div className="progress-fill" style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
    </div>
  );
}

// ── Sortable Table Header ────────────────────────────────
export function SortTh({ label, colKey, sortKey, sortDir, onSort }) {
  const active = sortKey === colKey;
  return (
    <th onClick={() => onSort(colKey)}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        {label}
        <span style={{ opacity: active ? 1 : 0.3, fontSize: 10 }}>
          {active && sortDir === 'asc' ? '▲' : '▼'}
        </span>
      </span>
    </th>
  );
}

// ── Status badge helper ──────────────────────────────────
export const STATUS_VARIANT = {
  active:    'success',
  approved:  'success',
  completed: 'success',
  pending:   'warning',
  review:    'info',
  rejected:  'danger',
  suspended: 'danger',
  inactive:  'muted',
  credit:    'success',
  debit:     'muted',
};
