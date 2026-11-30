import React, { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import { PageHeader, Section, Field, Input, Select, Textarea, Button } from '../../components/shared';
import { useApp } from '../../context/AppContext';
import { fmtKES } from '../../utils/format';
import { api } from '../../services/api';

const STEPS = ['Funding Request', 'Statement of Need', 'Review & Submit'];
const SEMESTERS = ['Semester 1', 'Semester 2', 'Semester 3', 'Full Year'];

function currentAcademicYear() {
  const now = new Date();
  const y = now.getFullYear();
  return now.getMonth() >= 7 ? `${y}/${y + 1}` : `${y - 1}/${y}`;
}

function freshForm() {
  return {
    fee_category_id: '',
    title: '',
    amount_requested: '',
    academic_year: currentAcademicYear(),
    semester: 'Semester 1',
    reason: '',
  };
}

export default function ApplyPage() {
  const { currentUser, navigate } = useApp();
  const profile = currentUser?.profile || {};

  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState([]);
  const [catLoading, setCatLoading] = useState(true);
  const [form, setForm] = useState(freshForm());

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    setCatLoading(true);
    try {
      const res = await api.get('/applications/fee-categories');
      setCategories(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setCatLoading(false);
    }
  }

  function set(k) {
    return e => setForm(f => ({ ...f, [k]: e.target.value }));
  }

  function validateStep(s) {
    if (s === 0) {
      if (!form.fee_category_id) return 'Please choose what you need funding for.';
      if (!form.title.trim()) return 'Please give your request a short title.';
      if (!(Number(form.amount_requested) >= 1)) return 'Please enter the amount you are requesting.';
      if (!form.academic_year.trim()) return 'Please enter the academic year.';
    }
    if (s === 1) {
      if (form.reason.trim().length < 20) return 'Your statement must be at least 20 characters. Please explain your situation.';
    }
    return '';
  }

  function next() {
    const msg = validateStep(step);
    if (msg) { setError(msg); return; }
    setError('');
    setStep(s => s + 1);
  }

  async function submit() {
    const msg = validateStep(0) || validateStep(1);
    if (msg) { setError(msg); return; }
    setSubmitting(true);
    setError('');
    try {
      await api.post('/applications', {
        fee_category_id: Number(form.fee_category_id),
        title: form.title.trim(),
        amount_requested: Number(form.amount_requested),
        academic_year: form.academic_year.trim(),
        semester: form.semester,
        reason: form.reason.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function startAnother() {
    setForm(freshForm());
    setStep(0);
    setError('');
    setSubmitted(false);
  }

  const categoryName = categories.find(c => String(c.id) === String(form.fee_category_id))?.name || '—';
  const fullName = `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || currentUser?.email || '—';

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
          Your application has been received. An administrator will review it, and you will get a notification when its status changes.
        </p>
        <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
          <Button variant="primary" onClick={() => navigate('myapps')}>View My Applications</Button>
          <Button variant="secondary" onClick={startAnother}>Start Another</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Apply for Fee Sponsorship" subtitle="Complete the 3 steps to submit your application" />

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
        {error && (
          <div style={{ color: '#f85149', fontSize: 13, marginBottom: 14 }}>{error}</div>
        )}

        {step === 0 && (
          <div>
            <Field label="What do you need funding for?">
              <Select value={form.fee_category_id} onChange={set('fee_category_id')}>
                <option value="">{catLoading ? 'Loading…' : 'Select a category'}</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </Field>
            <Field label="Request title" hint="A short name, for example: Semester 1 tuition">
              <Input value={form.title} onChange={set('title')} placeholder="e.g. Semester 1 tuition" />
            </Field>
            <Field label="Amount requested (KES)">
              <Input type="number" value={form.amount_requested} onChange={set('amount_requested')} placeholder="e.g. 45000" />
            </Field>
            <div className="field-2col">
              <Field label="Academic year">
                <Input value={form.academic_year} onChange={set('academic_year')} placeholder="2026/2027" />
              </Field>
              <Field label="Semester">
                <Select value={form.semester} onChange={set('semester')}>
                  {SEMESTERS.map(s => <option key={s} value={s}>{s}</option>)}
                </Select>
              </Field>
            </div>
          </div>
        )}

        {step === 1 && (
          <Field label="Statement of need" hint="Explain your circumstances and why you need sponsorship (at least 20 characters)">
            <Textarea value={form.reason} onChange={set('reason')} rows={7} placeholder="Describe your financial situation…" />
          </Field>
        )}

        {step === 2 && (
          <div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 18 }}>Review your details before submitting.</p>
            {[
              ['Applicant',         fullName],
              ['Institution',       profile.institution || '—'],
              ['Course',            profile.course || '—'],
              ['Funding for',       categoryName],
              ['Request title',     form.title || '—'],
              ['Amount requested',  form.amount_requested ? fmtKES(form.amount_requested) : '—'],
              ['Term',              `${form.academic_year} · ${form.semester}`],
              ['Statement',         form.reason || '—'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', padding: '9px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: 13 }}>
                <span style={{ color: 'var(--text-muted)', width: 170, flexShrink: 0 }}>{k}</span>
                <span style={{ fontWeight: 500 }}>{v}</span>
              </div>
            ))}
            {!profile.course && (
              <div style={{ marginTop: 14 }}>
                <Button variant="ghost" size="sm" onClick={() => navigate('profile')}>
                  Your course is missing. Update your profile first
                </Button>
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 26 }}>
          <Button variant="secondary" onClick={() => { setError(''); setStep(s => Math.max(0, s - 1)); }} disabled={step === 0 || submitting}>Back</Button>
          {step < STEPS.length - 1
            ? <Button variant="primary" onClick={next}>Next step</Button>
            : <Button variant="primary" onClick={submit} disabled={submitting}>{submitting ? 'Submitting…' : 'Submit application'}</Button>}
        </div>
      </Section>
    </div>
  );
}