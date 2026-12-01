import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GraduationCap, Heart, ArrowLeft, CheckCircle } from 'lucide-react';

const ROLES = [
  {
    id:    'student',
    label: 'Student',
    desc:  'Apply for fee sponsorship and track your applications.',
    icon:  GraduationCap,
    color: '#f59e0b',
    dim:   'rgba(245,158,11,0.10)',
  },
  {
    id:    'donor',
    label: 'Donor',
    desc:  'Support students financially and track your giving impact.',
    icon:  Heart,
    color: '#10b981',
    dim:   'rgba(16,185,129,0.10)',
  },
];

export default function RegisterPage({ onBack, onDone }) {
  const { register } = useApp();

  const [selected,    setSelected]    = useState('student');
  const [firstName,   setFirstName]   = useState('');
  const [lastName,    setLastName]    = useState('');
  const [email,       setEmail]       = useState('');
  const [password,    setPassword]    = useState('');
  const [institution, setInstitution] = useState('');
  const [donorType,   setDonorType]   = useState('individual');
  const [error,       setError]       = useState('');
  const [loading,     setLoading]     = useState(false);
  const [successMsg,  setSuccessMsg]  = useState('');

  const role = ROLES.find(r => r.id === selected);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const message = await register({
        email,
        password,
        role: selected,
        first_name: firstName,
        last_name:  lastName,
        institution: selected === 'student' ? institution : undefined,
        organization_type: selected === 'donor' ? donorType : undefined,
      });
      setSuccessMsg(message || 'Registration successful. Your account is pending admin approval.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (successMsg) {
    return (
      <div style={{
        minHeight:      '100vh',
        background:     '#0d1117',
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        justifyContent: 'center',
        padding:        '24px',
        fontFamily:     "'DM Sans', system-ui, sans-serif",
      }}>
        <div style={{
          width:        '100%',
          maxWidth:     440,
          background:   '#161b22',
          border:       '1px solid #30363d',
          borderRadius: 16,
          padding:      '40px 32px',
          textAlign:    'center',
          boxShadow:    '0 20px 60px rgba(0,0,0,0.5)',
        }}>
          <div style={{
            width:          56,
            height:         56,
            borderRadius:   '50%',
            background:     'rgba(16,185,129,0.10)',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            margin:         '0 auto 20px',
          }}>
            <CheckCircle size={28} color="#10b981" />
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: '#e6edf3', marginBottom: 10 }}>
            Registration submitted
          </h2>
          <p style={{ fontSize: 13.5, color: '#8b949e', lineHeight: 1.6, marginBottom: 28 }}>
            {successMsg}
          </p>
          <button
            onClick={() => onDone()}
            style={{
              width:        '100%',
              padding:      '11px 20px',
              background:   '#1e4db7',
              color:        '#fff',
              border:       'none',
              borderRadius: 8,
              fontSize:     14,
              fontWeight:   600,
              cursor:       'pointer',
              fontFamily:   'inherit',
            }}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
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

      {/* Back button */}
      <div style={{ width: '100%', maxWidth: 880, marginBottom: 16 }}>
        <button
          onClick={() => onBack()}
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
          }}
        >
          <ArrowLeft size={14} />
          Back to Home
        </button>
      </div>

      {/* Main card */}
      <div style={{
        width:               '100%',
        maxWidth:            880,
        display:             'grid',
        gridTemplateColumns: '1fr 1fr',
        borderRadius:        16,
        overflow:            'hidden',
        border:              '1px solid #30363d',
        boxShadow:           '0 20px 60px rgba(0,0,0,0.5)',
      }}>

        {/* Left panel — role selector */}
        <div style={{ background: '#0d1117', padding: '40px 32px', borderRight: '1px solid #30363d' }}>
          <div style={{ marginBottom: 32 }}>
            <span style={{ fontSize: 15, fontWeight: 700, color: '#e6edf3' }}>SFSD Portal</span>
            <p style={{ fontSize: 13, color: '#8b949e', marginTop: 8 }}>
              Create an account to get started.
            </p>
          </div>

          <p style={{
            fontSize: 12, fontWeight: 600, textTransform: 'uppercase',
            letterSpacing: '0.08em', color: '#484f58', marginBottom: 14,
          }}>
            I am registering as
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {ROLES.map((r) => {
              const Icon   = r.icon;
              const active = selected === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => { setSelected(r.id); setError(''); }}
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

        {/* Right panel — form */}
        <div style={{ background: '#161b22', padding: '40px 32px' }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: '#e6edf3', marginBottom: 6 }}>
            Create your account
          </h2>
          <p style={{ fontSize: 13.5, color: '#8b949e', marginBottom: 24 }}>
            Registering as <strong style={{ color: '#e6edf3' }}>{role.label}</strong>
          </p>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, color: '#8b949e', marginBottom: 7 }}>
                  First name
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  required
                  style={{
                    width: '100%', background: '#0d1117', border: '1px solid #30363d',
                    borderRadius: 8, padding: '10px 14px', color: '#e6edf3',
                    fontSize: 13.5, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box',
                  }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, color: '#8b949e', marginBottom: 7 }}>
                  Last name
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  required
                  style={{
                    width: '100%', background: '#0d1117', border: '1px solid #30363d',
                    borderRadius: 8, padding: '10px 14px', color: '#e6edf3',
                    fontSize: 13.5, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box',
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, color: '#8b949e', marginBottom: 7 }}>
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                style={{
                  width: '100%', background: '#0d1117', border: '1px solid #30363d',
                  borderRadius: 8, padding: '10px 14px', color: '#e6edf3',
                  fontSize: 13.5, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, color: '#8b949e', marginBottom: 7 }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
                minLength={6}
                style={{
                  width: '100%', background: '#0d1117', border: '1px solid #30363d',
                  borderRadius: 8, padding: '10px 14px', color: '#e6edf3',
                  fontSize: 13.5, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box',
                }}
              />
            </div>

            {selected === 'student' && (
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, color: '#8b949e', marginBottom: 7 }}>
                  Institution <span style={{ color: '#484f58' }}>(optional)</span>
                </label>
                <input
                  type="text"
                  value={institution}
                  onChange={e => setInstitution(e.target.value)}
                  placeholder="e.g. University of Nairobi"
                  style={{
                    width: '100%', background: '#0d1117', border: '1px solid #30363d',
                    borderRadius: 8, padding: '10px 14px', color: '#e6edf3',
                    fontSize: 13.5, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box',
                  }}
                />
              </div>
            )}

            {selected === 'donor' && (
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12.5, fontWeight: 500, color: '#8b949e', marginBottom: 7 }}>
                  Donor type
                </label>
                <select
                  value={donorType}
                  onChange={e => setDonorType(e.target.value)}
                  style={{
                    width: '100%', background: '#0d1117', border: '1px solid #30363d',
                    borderRadius: 8, padding: '10px 14px', color: '#e6edf3',
                    fontSize: 13.5, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box',
                  }}
                >
                  <option value="individual">Individual</option>
                  <option value="corporate">Corporate</option>
                  <option value="ngo">NGO</option>
                </select>
              </div>
            )}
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
                width:        '100%',
                padding:      '11px 20px',
                background:   loading ? '#333' : role.color,
                color:        '#fff',
                border:       'none',
                borderRadius: 8,
                fontSize:     14,
                fontWeight:   600,
                cursor:       loading ? 'not-allowed' : 'pointer',
                fontFamily:   'inherit',
              }}
            >
              {loading ? 'Submitting...' : `Register as ${role.label}`}
            </button>
          </form>

          <p style={{ fontSize: 12, color: '#484f58', marginTop: 16, textAlign: 'center' }}>
            Already have an account?{' '}
            <button
              onClick={() => onDone()}
              style={{
                background: 'none', border: 'none', color: '#1e4db7',
                cursor: 'pointer', fontSize: 12, fontWeight: 600, fontFamily: 'inherit',
              }}
            >
              Log in
            </button>
          </p>
        </div>

      </div>
    </div>
  );
}
