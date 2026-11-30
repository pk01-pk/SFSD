import React, { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import { PageHeader, Section, Tabs, Field, Input, Select, Textarea, Button, Avatar, Badge } from '../../components/shared';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';

const TABS = ['Profile', 'Security'];

export default function ProfilePage() {
  const { currentUser } = useApp();
  const role = currentUser?.role;

  const [tab, setTab] = useState('Profile');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    first_name: '', last_name: '', phone: '',
    institution: '', course: '', year_of_study: '', gpa: '',
    organization: '', organization_type: 'individual', website: '', bio: '',
  });

  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    let data = currentUser?.profile || {};
    try {
      if (role === 'student') {
        const res = await api.get('/students/me');
        if (res.data) data = res.data;
      } else if (role === 'donor') {
        const res = await api.get('/donors/me');
        if (res.data) data = res.data;
      }
    } catch (err) {
      // fall back to the profile saved at login
    }
    setForm({
      first_name: data.first_name || '',
      last_name: data.last_name || '',
      phone: data.phone || '',
      institution: data.institution || '',
      course: data.course || '',
      year_of_study: data.year_of_study ?? '',
      gpa: data.gpa ?? '',
      organization: data.organization || '',
      organization_type: data.organization_type || 'individual',
      website: data.website || '',
      bio: data.bio || '',
    });
    setLoading(false);
  }

  function set(k) {
    return e => setForm(f => ({ ...f, [k]: e.target.value }));
  }

  const orNull = (v) => (String(v).trim() === '' ? null : String(v).trim());

  async function saveProfile() {
    setError('');
    setSaved(false);

    if (role === 'student' && form.gpa !== '' && (isNaN(Number(form.gpa)) || Number(form.gpa) < 0 || Number(form.gpa) > 4)) {
      setError('GPA must be a number between 0 and 4.');
      return;
    }

    setSaving(true);
    try {
      if (role === 'student') {
        await api.put('/students/me', {
          first_name: orNull(form.first_name),
          last_name: orNull(form.last_name),
          phone: orNull(form.phone),
          institution: orNull(form.institution),
          course: orNull(form.course),
          year_of_study: form.year_of_study === '' ? null : Number(form.year_of_study),
          gpa: form.gpa === '' ? null : Number(form.gpa),
        });
      } else if (role === 'donor') {
        await api.put('/donors/me', {
          first_name: orNull(form.first_name),
          last_name: orNull(form.last_name),
          phone: orNull(form.phone),
          organization: orNull(form.organization),
          organization_type: form.organization_type,
          website: orNull(form.website),
          bio: orNull(form.bio),
        });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function changePassword() {
    setPwMsg({ type: '', text: '' });
    if (!pw.current) { setPwMsg({ type: 'error', text: 'Enter your current password.' }); return; }
    if (pw.next.length < 6) { setPwMsg({ type: 'error', text: 'New password must be at least 6 characters.' }); return; }
    if (pw.next !== pw.confirm) { setPwMsg({ type: 'error', text: 'New passwords do not match.' }); return; }
    setPwSaving(true);
    try {
      await api.put('/auth/change-password', { current_password: pw.current, new_password: pw.next });
      setPw({ current: '', next: '', confirm: '' });
      setPwMsg({ type: 'ok', text: 'Password updated.' });
    } catch (err) {
      setPwMsg({ type: 'error', text: err.message });
    } finally {
      setPwSaving(false);
    }
  }

  const displayName = `${form.first_name} ${form.last_name}`.trim() || currentUser?.email || '';
  const initials = (`${form.first_name[0] || ''}${form.last_name[0] || ''}` || currentUser?.email?.[0] || '?').toUpperCase();

  return (
    <div>
      <PageHeader title="Profile & Settings" subtitle="Manage your account details" />

      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === 'Profile' && (
        <div style={{ maxWidth: 580 }}>
          <Section style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <Avatar initials={initials} size="xl" />
              <div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>{displayName}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>{currentUser?.email}</div>
                <Badge variant="accent" style={{ marginTop: 8, textTransform: 'capitalize' }}>{role}</Badge>
              </div>
            </div>

            {loading && <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading…</div>}

            {!loading && role === 'admin' && (
              <div style={{ color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.6 }}>
                This is the administrator account. Use the Security tab to change your password.
              </div>
            )}

            {!loading && role !== 'admin' && (
              <>
                {error && <div style={{ color: '#f85149', fontSize: 13, marginBottom: 14 }}>{error}</div>}

                <div className="field-2col">
                  <Field label="First name"><Input value={form.first_name} onChange={set('first_name')} /></Field>
                  <Field label="Last name"><Input value={form.last_name} onChange={set('last_name')} /></Field>
                </div>

                <div className="field-2col">
                  <Field label="Email address"><Input type="email" value={currentUser?.email || ''} readOnly style={{ opacity: 0.6 }} /></Field>
                  <Field label="Phone number"><Input value={form.phone} onChange={set('phone')} placeholder="+254 7XX XXX XXX" /></Field>
                </div>

                {role === 'student' && (
                  <>
                    <Field label="Institution">
                      <Input value={form.institution} onChange={set('institution')} placeholder="e.g. Pioneer International University" />
                    </Field>
                    <Field label="Course / Program">
                      <Input value={form.course} onChange={set('course')} placeholder="e.g. BSc Information Technology" />
                    </Field>
                    <div className="field-2col">
                      <Field label="Year of study">
                        <Select value={form.year_of_study} onChange={set('year_of_study')}>
                          <option value="">Select year</option>
                          {[1, 2, 3, 4, 5, 6].map(y => <option key={y} value={y}>Year {y}</option>)}
                        </Select>
                      </Field>
                      <Field label="Current GPA" hint="On a 4.0 scale">
                        <Input value={form.gpa} onChange={set('gpa')} placeholder="3.5" />
                      </Field>
                    </div>
                  </>
                )}

                {role === 'donor' && (
                  <>
                    <div className="field-2col">
                      <Field label="Organization (optional)">
                        <Input value={form.organization} onChange={set('organization')} />
                      </Field>
                      <Field label="Donor type">
                        <Select value={form.organization_type} onChange={set('organization_type')}>
                          <option value="individual">Individual</option>
                          <option value="corporate">Corporate</option>
                        </Select>
                      </Field>
                    </div>
                    <Field label="Website (optional)">
                      <Input value={form.website} onChange={set('website')} placeholder="https://" />
                    </Field>
                    <Field label="Short bio">
                      <Textarea value={form.bio} onChange={set('bio')} rows={3} placeholder="Tell us a bit about yourself…" />
                    </Field>
                  </>
                )}

                <Button variant="primary" onClick={saveProfile} disabled={saving}>
                  {saved ? <><Check size={13} /> Saved</> : saving ? 'Saving…' : 'Save changes'}
                </Button>
              </>
            )}
          </Section>
        </div>
      )}

      {tab === 'Security' && (
        <div style={{ maxWidth: 440 }}>
          <Section title="Change password">
            {pwMsg.text && (
              <div style={{ color: pwMsg.type === 'ok' ? '#3fb950' : '#f85149', fontSize: 13, marginBottom: 14 }}>{pwMsg.text}</div>
            )}
            <Field label="Current password">
              <Input type="password" value={pw.current} onChange={e => setPw(p => ({ ...p, current: e.target.value }))} />
            </Field>
            <Field label="New password" hint="At least 6 characters">
              <Input type="password" value={pw.next} onChange={e => setPw(p => ({ ...p, next: e.target.value }))} />
            </Field>
            <Field label="Confirm new password">
              <Input type="password" value={pw.confirm} onChange={e => setPw(p => ({ ...p, confirm: e.target.value }))} />
            </Field>
            <Button variant="primary" onClick={changePassword} disabled={pwSaving}>
              {pwSaving ? 'Updating…' : 'Update password'}
            </Button>
          </Section>
        </div>
      )}
    </div>
  );
}