import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { PageHeader, Section, Tabs, Field, Input, Select, Textarea, Checkbox, Button, Avatar, Badge } from '../../components/shared';
import { useApp } from '../../context/AppContext';

const TABS = ['Profile', 'Preferences', 'Security'];

export default function ProfilePage() {
  const { currentUser } = useApp();
  const [tab, setTab]     = useState('Profile');
  const [saved, setSaved] = useState(false);
  const [notifs, setNotifs] = useState({ email: true, sms: false, digest: true });

  function save() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const role = currentUser?.role;

  return (
    <div>
      <PageHeader title="Profile & Settings" subtitle="Manage your account and preferences" />

      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === 'Profile' && (
        <div style={{ maxWidth: 580 }}>
          <Section style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <Avatar initials={currentUser?.avatar} size="xl" />
              <div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>{currentUser?.name}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>{currentUser?.title}</div>
                <Badge variant="accent" style={{ marginTop: 8, textTransform: 'capitalize' }}>{role}</Badge>
              </div>
            </div>

            <div className="field-2col">
              <Field label="Full name">
                <Input defaultValue={currentUser?.name} />
              </Field>
              <Field label="Email address">
                <Input type="email" defaultValue={currentUser?.email} />
              </Field>
            </div>

            <Field label="Phone number">
              <Input placeholder="+254 7XX XXX XXX" />
            </Field>

            {role === 'student' && (
              <>
                <div className="field-2col">
                  <Field label="Student ID">
                    <Input defaultValue={currentUser?.id} readOnly style={{ opacity: 0.6 }} />
                  </Field>
                  <Field label="Program">
                    <Input defaultValue={currentUser?.program} />
                  </Field>
                </div>
                <div className="field-2col">
                  <Field label="Year of study">
                    <Select defaultValue={currentUser?.year}>
                      {[1,2,3,4,5,6].map(y => <option key={y} value={y}>Year {y}</option>)}
                    </Select>
                  </Field>
                  <Field label="Institution">
                    <Input defaultValue={currentUser?.institution} />
                  </Field>
                </div>
              </>
            )}

            {role === 'donor' && (
              <Field label="Organization / Title">
                <Input placeholder="Your organization (optional)" />
              </Field>
            )}

            {role === 'admin' && (
              <Field label="Department">
                <Select defaultValue="platform">
                  <option value="platform">Platform Administration</option>
                  <option value="finance">Finance</option>
                  <option value="operations">Operations</option>
                </Select>
              </Field>
            )}

            <Field label="Short bio" hint="Shown on your public profile">
              <Textarea placeholder="Tell us a bit about yourself…" rows={3} />
            </Field>

            <Button variant="primary" onClick={save}>
              {saved ? <><Check size={13} /> Saved</> : 'Save changes'}
            </Button>
          </Section>
        </div>
      )}

      {tab === 'Preferences' && (
        <div style={{ maxWidth: 480 }}>
          <Section title="Notifications" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Checkbox
                label="Email me when my application status changes"
                checked={notifs.email}
                onChange={e => setNotifs(n => ({ ...n, email: e.target.checked }))}
              />
              <Checkbox
                label="SMS alerts for disbursements and payments"
                checked={notifs.sms}
                onChange={e => setNotifs(n => ({ ...n, sms: e.target.checked }))}
              />
              <Checkbox
                label="Weekly summary digest"
                checked={notifs.digest}
                onChange={e => setNotifs(n => ({ ...n, digest: e.target.checked }))}
              />
            </div>
          </Section>

          <Section title="Display" style={{ marginBottom: 16 }}>
            <Field label="Language">
              <Select defaultValue="en">
                <option value="en">English</option>
                <option value="sw">Kiswahili</option>
              </Select>
            </Field>
            <Field label="Date format">
              <Select defaultValue="dmy">
                <option value="dmy">DD/MM/YYYY</option>
                <option value="mdy">MM/DD/YYYY</option>
                <option value="iso">YYYY-MM-DD</option>
              </Select>
            </Field>
          </Section>

          <Button variant="primary" onClick={save}>
            {saved ? <><Check size={13} /> Saved</> : 'Save preferences'}
          </Button>
        </div>
      )}

      {tab === 'Security' && (
        <div style={{ maxWidth: 440 }}>
          <Section title="Change password">
            <Field label="Current password"><Input type="password" placeholder="••••••••" /></Field>
            <Field label="New password"     hint="At least 8 characters"><Input type="password" placeholder="••••••••" /></Field>
            <Field label="Confirm new password"><Input type="password" placeholder="••••••••" /></Field>
            <Button variant="primary" onClick={save}>
              {saved ? <><Check size={13} /> Updated</> : 'Update password'}
            </Button>
          </Section>

          <Section title="Danger zone" style={{ marginTop: 16, borderColor: 'rgba(248,81,73,0.2)' }}>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14, lineHeight: 1.6 }}>
              Deleting your account is irreversible. All data associated with this account will be permanently removed.
            </p>
            <Button variant="danger">Delete my account</Button>
          </Section>
        </div>
      )}
    </div>
  );
}
