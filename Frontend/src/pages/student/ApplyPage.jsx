import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { PageHeader, Section, Field, Input, Select, Textarea, Button } from '../../components/shared';
import { useApp } from '../../context/AppContext';

const STEPS = ['Personal Info', 'Academic Details', 'Financial Need', 'Review & Submit'];

export default function ApplyPage() {
  const { currentUser, navigate } = useApp();
  const [step, setStep]           = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    fullName: currentUser?.name || '',
    idNumber: '', phone: '', email: currentUser?.email || '',
    program: currentUser?.program || '', year: currentUser?.year || '', gpa: currentUser?.gpa || '',
    institution: currentUser?.institution || '',
    income: '', dependants: '', statement: '',
  });

  function set(k) { return e => setForm(f => ({ ...f, [k]: e.target.value })); }

  if (submitted) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 440, gap: 16 }}>
        <div style={{
          width: 68, height: 68, borderRadius: '50%',
          background: 'var(--accent-dim)', border: '1px solid var(--accent-border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Check size={30} color="var(--accent)" />
        </div>
        <h2 style={{ fontSize: 21, fontWeight: 700 }}>Application submitted</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 14, textAlign: 'center', maxWidth: 380, lineHeight: 1.6 }}>
          Your sponsorship application has been received. We'll notify you by email once it's been reviewed — typically within 3–5 business days.
        </p>
        <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
          <Button variant="primary" onClick={() => navigate('myapps')}>View My Applications</Button>
          <Button variant="secondary" onClick={() => { setSubmitted(false); setStep(0); }}>Start Another</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Apply for Fee Sponsorship" subtitle="Complete all 4 steps to submit your application" />

      {/* Stepper */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 32, maxWidth: 680 }}>
        {STEPS.map((s, i) => (
          <React.Fragment key={s}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: i <= step ? 'var(--accent)' : 'var(--surface-2)',
                border: `2px solid ${i <= step ? 'var(--accent)' : 'var(--border)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 700,
                color: i <= step ? '#fff' : 'var(--text-muted)',
                flexShrink: 0, transition: 'all 0.2s',
              }}>
                {i < step ? <Check size={13} /> : i + 1}
              </div>
              <span style={{ fontSize: 13, fontWeight: i === step ? 600 : 400, color: i === step ? 'var(--text)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>{s}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{ flex: 1, height: 2, background: i < step ? 'var(--accent)' : 'var(--border)', margin: '0 14px', transition: 'background 0.2s' }} />
            )}
          </React.Fragment>
        ))}
      </div>

      <Section title={STEPS[step]} style={{ maxWidth: 600 }}>
        {step === 0 && (
          <div>
            <div className="field-2col">
              <Field label="Full name"><Input value={form.fullName} onChange={set('fullName')} placeholder="Jane Doe" /></Field>
              <Field label="National ID number"><Input value={form.idNumber} onChange={set('idNumber')} placeholder="12345678" /></Field>
            </div>
            <div className="field-2col">
              <Field label="Phone number"><Input value={form.phone} onChange={set('phone')} placeholder="+254 7XX XXX XXX" /></Field>
              <Field label="Email address"><Input type="email" value={form.email} onChange={set('email')} placeholder="you@email.com" /></Field>
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <Field label="Institution"><Input value={form.institution} onChange={set('institution')} placeholder="University of Nairobi" /></Field>
            <div className="field-2col">
              <Field label="Program of study"><Input value={form.program} onChange={set('program')} placeholder="Computer Science" /></Field>
              <Field label="Year of study">
                <Select value={form.year} onChange={set('year')}>
                  <option value="">Select year</option>
                  {[1,2,3,4,5,6].map(y => <option key={y} value={y}>Year {y}</option>)}
                </Select>
              </Field>
            </div>
            <Field label="Current GPA" hint="On a 4.0 scale"><Input value={form.gpa} onChange={set('gpa')} placeholder="3.5" /></Field>
          </div>
        )}

        {step === 2 && (
          <div>
            <Field label="Annual household income (KES)">
              <Select value={form.income} onChange={set('income')}>
                <option value="">Select range</option>
                <option>Below 100,000</option>
                <option>100,000 – 300,000</option>
                <option>300,000 – 500,000</option>
                <option>Above 500,000</option>
              </Select>
            </Field>
            <Field label="Number of dependants">
              <Input type="number" value={form.dependants} onChange={set('dependants')} placeholder="e.g. 4" />
            </Field>
            <Field label="Statement of need" hint="Explain your circumstances and why you need sponsorship (min. 100 words)">
              <Textarea value={form.statement} onChange={set('statement')} rows={6} placeholder="Describe your financial situation…" />
            </Field>
          </div>
        )}

        {step === 3 && (
          <div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 18 }}>Review your details before submitting.</p>
            {[
              ['Full name',         form.fullName || '—'],
              ['ID number',         form.idNumber || '—'],
              ['Email',             form.email || '—'],
              ['Institution',       form.institution || '—'],
              ['Program / Year',    `${form.program || '—'}, Year ${form.year || '—'}`],
              ['GPA',               form.gpa || '—'],
              ['Household income',  form.income || '—'],
              ['Dependants',        form.dependants || '—'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', padding: '9px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: 13 }}>
                <span style={{ color: 'var(--text-muted)', width: 170, flexShrink: 0 }}>{k}</span>
                <span style={{ fontWeight: 500 }}>{v}</span>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 26 }}>
          <Button variant="secondary" onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}>Back</Button>
          {step < STEPS.length - 1
            ? <Button variant="primary" onClick={() => setStep(s => s + 1)}>Next step</Button>
            : <Button variant="primary" onClick={() => setSubmitted(true)}>Submit application</Button>}
        </div>
      </Section>
    </div>
  );
}
