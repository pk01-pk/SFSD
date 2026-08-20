import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GraduationCap, Heart, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';

const ROLES = [
  {
    id:    'admin',
    label: 'Administrator',
    desc:  'Manage students, donors, applications, and disbursements across the platform.',
    icon:  ShieldCheck,
    color: '#6366f1',
    dim:   'rgba(99,102,241,0.10)',
    user:  'Alex Odhiambo',
    email: 'admin@sfsd.co.ke',
  },
  {
    id:    'student',
    label: 'Student',
    desc:  'Apply for fee sponsorship, track your applications, and view disbursements.',
    icon:  GraduationCap,
    color: '#f59e0b',
    dim:   'rgba(245,158,11,0.10)',
    user:  'Amara Kamau',
    email: 'student1@sfsd.co.ke',
  },
  {
    id:    'donor',
    label: 'Donor',
    desc:  'Support students financially, browse matches, and track your giving impact.',
    icon:  Heart,
    color: '#10b981',
    dim:   'rgba(16,185,129,0.10)',
    user:  'Dana Donor',
    email: 'donor1@sfsd.co.ke',
  },
];

export default function LoginPage({ onBack }) {
  const { login, setAuthView } = useApp();
  const [selected, setSelected] = useState('admin');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const role = ROLES.find(r => r.id === selected);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password, selected);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight:       '100vh',
      background:      '#0d1117',
      display:         'flex',
      flexDirection:   'column',
      alignItems:      'center',
      justifyContent:  'center',
      padding:         '24px',
      fontFamily:      "'DM Sans', system-ui, sans-serif",
    }}>

      {/* ── Back button ── */}
      <div style={{ width: '100%', maxWidth: 880, marginBottom: 16 }}>
        <button
          onClick={() => setAuthView('landing')}
          style={{
            display:      'inline-flex',
            alignItems:   'center',
            gap:          6,
            padding:      '7px 14px',
            background:   'transparent',
            border:       '1px solid #30363d',
            borderRadius: 8,
            color:        '#8b949e',
            fontSize:     13,
            fontWeight:   500,
            cursor:       'pointer',
            fontFamily:   'inherit',
            transition:   'color .15s, border-color .15s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.color        = '#e6edf3';
            e.currentTarget.style.borderColor  = '#8b949e';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.color        = '#8b949e';
            e.currentTarget.style.borderColor  = '#30363d';
          }}
        >
          <ArrowLeft size={14} />
          Back to Home
        </button>
      </div>

      {/* ── Main card ── */}
      <div style={{
        width:               '100%',
        maxWidth:            880,
        display:             'grid',
        gridTemplateColumns: '1fr 1fr',
        gap:                 0,
        borderRadius:        16,
        overflow:            'hidden',
        border:              '1px solid #30363d',
        boxShadow:           '0 20px 60px rgba(0,0,0,0.5)',
      }}>

        {/* Left panel — role selector */}
        <div style={{ background: '#0d1117', padding: '40px 32px', borderRight: '1px solid #30363d' }}>
          <div style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8,
                background: '#161b22', border: '1px solid #30363d',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8b949e" strokeWidth="2" strokeLinecap="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                  <path d="M6 12v5c3 3 9 3 12 0v-5"/>
                </svg>
              </div>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#e6edf3' }}>SFSD Portal</span>
            </div>
            <p style={{ fontSize: 13, color: '#8b949e' }}>
              Student Fee Sponsorship &amp; Donor Matching
            </p>
          </div>

          <p style={{
            fontSize: 12, fontWeight: 600, textTransform: 'uppercase',
            letterSpacing: '0.08em', color: '#484f58', marginBottom: 14,
          }}>
            Select your role
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {ROLES.map((r) => {
              const Icon   = r.icon;
              const active = selected === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => { setSelected(r.id); setEmail(''); setError(''); }}
                  style={{
                    background:    active ? r.dim : '#161b22',
                    border:        `1px solid ${active ? r.color + '55' : '#21262d'}`,
                    borderRadius:  10,
                    padding:       '14px 16px',
                    cursor:        'pointer',
                    textAlign:     'left',
                    display:       'flex',
                    alignItems:    'flex-start',
                    gap:           12,
                    transition:    'all 0.15s',
                    outline:       active ? `2px solid ${r.color}33` : 'none',
                    outlineOffset: 2,
                  }}
                >
                  <div style={{
                    width:      34,
                    height:     34,
                    borderRadius: 8,
                    background: active ? `${r.color}22` : '#21262d',
                    border:     `1px solid ${active ? r.color + '44' : '#30363d'}`,
                    display:    'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color:      active ? r.color : '#484f58',
                    flexShrink: 0,
                    transition: 'all 0.15s',
                  }}>
                    <Icon size={16} />
                  </div>
                  <div>
                    <div style={{
                      fontSize: 13.5, fontWeight: 600,
                      color: active ? r.color : '#e6edf3',
                      marginBottom: 3,
                    }}>
                      {r.label}
                    </div>
                    <div style={{ fontSize: 12, color: '#8b949e', lineHeight: 1.5 }}>
                      {r.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right panel — login form */}
        <div style={{
          background:     '#161b22',
          padding:        '40px 32px',
          display:        'flex',
          flexDirection:  'column',
          justifyContent: 'center',
        }}>
          <div style={{
            display:       'inline-flex',
            alignItems:    'center',
            gap:           7,
            padding:       '4px 10px',
            borderRadius:  20,
            background:    role.dim,
            border:        `1px solid ${role.color}44`,
            color:         role.color,
            fontSize:      11,
            fontWeight:    600,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            marginBottom:  24,
            alignSelf:     'flex-start',
          }}>
            {React.createElement(role.icon, { size: 11 })}
            {role.label} Login
          </div>

          <h2 style={{
            fontSize:      22,
            fontWeight:    700,
            color:         '#e6edf3',
            marginBottom:  6,
            letterSpacing: '-0.02em',
          }}>
            Welcome back
          </h2>
          <p style={{ fontSize: 13.5, color: '#8b949e', marginBottom: 28 }}>
            Sign in as <strong style={{ color: '#e6edf3' }}>{role.user}</strong>
          </p>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label style={{
                display: 'block', fontSize: 12.5,
                fontWeight: 500, color: '#8b949e', marginBottom: 7,
              }}>
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder={role.email}
                required
                style={{
                  width: '100%', background: '#0d1117',
                  border: '1px solid #30363d', borderRadius: 8,
                  padding: '10px 14px', color: '#e6edf3',
                  fontSize: 13.5, fontFamily: 'inherit',
                  outline: 'none', boxSizing: 'border-box',
                }}
                onFocus={e => { e.target.style.borderColor = role.color; }}
                onBlur={e  => { e.target.style.borderColor = '#30363d'; }}
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{
                display: 'block', fontSize: 12.5,
                fontWeight: 500, color: '#8b949e', marginBottom: 7,
              }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                style={{
                  width: '100%', background: '#0d1117',
                  border: '1px solid #30363d', borderRadius: 8,
                  padding: '10px 14px', color: '#e6edf3',
                  fontSize: 13.5, fontFamily: 'inherit',
                  outline: 'none', boxSizing: 'border-box',
                }}
                onFocus={e => { e.target.style.borderColor = role.color; }}
                onBlur={e  => { e.target.style.borderColor = '#30363d'; }}
              />
            </div>

            {error && (
              <div style={{
                marginBottom: 16, padding: '10px 14px',
                background: '#2d1b1b', border: '1px solid #f8514944',
                borderRadius: 8, fontSize: 13, color: '#f85149',
              }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width:          '100%',
                padding:        '11px 20px',
                background:     loading ? '#333' : role.color,
                color:          '#fff',
                border:         'none',
                borderRadius:   8,
                fontSize:       14,
                fontWeight:     600,
                cursor:         loading ? 'not-allowed' : 'pointer',
                display:        'flex',
                alignItems:     'center',
                justifyContent: 'center',
                gap:            8,
                fontFamily:     'inherit',
                transition:     'opacity 0.15s',
              }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.opacity = '0.88'; }}
              onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
            >
              {loading ? 'Signing in...' : `Sign in as ${role.label}`}
              {!loading && <ArrowLeft size={15} style={{ transform: 'rotate(180deg)' }} />}
            </button>
          </form>

          <div style={{
            marginTop:    20,
            padding:      '12px 14px',
            background:   '#0d1117',
            borderRadius: 8,
            border:       '1px solid #21262d',
            fontSize:     12,
            color:        '#484f58',
          }}>
            Use your seeded credentials to sign in.
          </div>

          <p style={{
            marginTop: 18,
            textAlign: 'center',
            fontSize:  13,
            color:     '#8b949e',
          }}>
            Don't have an account?{' '}
            <button
              type="button"
              onClick={() => setAuthView('register')}
              style={{
                background:     'none',
                border:         'none',
                padding:        0,
                color:          role.color,
                fontWeight:     600,
                fontSize:       13,
                cursor:         'pointer',
                fontFamily:     'inherit',
                textDecoration: 'none',
              }}
              onMouseEnter={e => { e.currentTarget.style.textDecoration = 'underline'; }}
              onMouseLeave={e => { e.currentTarget.style.textDecoration = 'none'; }}
            >
              Register
            </button>
          </p>
        </div>

      </div>
    </div>
  );
}
