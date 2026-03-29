'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { Cause, Availability, EventType } from '@/lib/data';

const CAUSES: { value: Cause; emoji: string }[] = [
  { value: 'Environment', emoji: '🌱' },
  { value: 'Education', emoji: '📚' },
  { value: 'Community Service', emoji: '🤝' },
  { value: 'Health', emoji: '🏥' },
  { value: 'Animals', emoji: '🐾' },
  { value: 'Arts & Culture', emoji: '🎨' },
];

const AVAILABILITY: { value: Availability; emoji: string }[] = [
  { value: 'Weekdays', emoji: '💼' },
  { value: 'Weekends', emoji: '🌅' },
  { value: 'Evenings', emoji: '🌙' },
];

const EVENT_TYPES: { value: EventType; emoji: string }[] = [
  { value: 'Hands-on volunteering', emoji: '🛠️' },
  { value: 'Social/community', emoji: '🤝' },
  { value: 'Fundraising', emoji: '💰' },
  { value: 'Awareness campaigns', emoji: '📢' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { currentUser, saveOnboarding } = useStore();
  const [step, setStep] = useState(0);
  const [causes, setCauses] = useState<Cause[]>([]);
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [eventTypes, setEventTypes] = useState<EventType[]>([]);
  
  const [location, setLocation] = useState('');
  const [age, setAge] = useState('');
  const [school, setSchool] = useState('');
  const [employer, setEmployer] = useState('');
  const [bio, setBio] = useState('');

  const toggleItem = <T,>(list: T[], setList: (v: T[]) => void, item: T) => {
    setList(list.includes(item) ? list.filter(x => x !== item) : [...list, item]);
  };

  const handleFinish = () => {
    saveOnboarding(causes, availability, eventTypes, {
      location: location.trim() || undefined,
      age: age ? parseInt(age, 10) : undefined,
      school: school.trim() || undefined,
      employer: employer.trim() || undefined,
      bio: bio.trim() || undefined,
    });
    router.push('/home');
  };

  const steps = [
    {
      title: '👋 Tell us about yourself',
      subtitle: 'This helps organizations know who is volunteering.',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Location (City, State) *</label>
            <input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. New York, NY" />
          </div>
          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Age</label>
              <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="e.g. 25" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">School</label>
              <input value={school} onChange={e => setSchool(e.target.value)} placeholder="e.g. NYU" />
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Employer</label>
            <input value={employer} onChange={e => setEmployer(e.target.value)} placeholder="e.g. Google" />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Bio (Optional)</label>
            <textarea value={bio} onChange={e => setBio(e.target.value)} placeholder="A quick about me..." rows={2} style={{ resize: 'vertical' }} />
          </div>
        </div>
      ),
      valid: location.trim().length > 0,
    },
    {
      title: '🌟 What causes do you care about?',
      subtitle: 'Select all that apply — we\'ll use these to match you with events.',
      content: (
        <div className="checkbox-group">
          {CAUSES.map(c => (
            <label key={c.value} className={`checkbox-pill ${causes.includes(c.value) ? 'selected' : ''}`}>
              <input type="checkbox" style={{ display: 'none' }} onChange={() => toggleItem(causes, setCauses, c.value)} />
              {c.emoji} {c.value}
            </label>
          ))}
        </div>
      ),
      valid: causes.length > 0,
    },
    {
      title: '📅 When are you available?',
      subtitle: 'This helps us surface events at the right time.',
      content: (
        <div className="checkbox-group">
          {AVAILABILITY.map(a => (
            <label key={a.value} className={`checkbox-pill ${availability.includes(a.value) ? 'selected' : ''}`}>
              <input type="checkbox" style={{ display: 'none' }} onChange={() => toggleItem(availability, setAvailability, a.value)} />
              {a.emoji} {a.value}
            </label>
          ))}
        </div>
      ),
      valid: availability.length > 0,
    },
    {
      title: '🎯 What type of events do you prefer?',
      subtitle: 'We\'ll prioritize these in your feed.',
      content: (
        <div className="checkbox-group">
          {EVENT_TYPES.map(et => (
            <label key={et.value} className={`checkbox-pill ${eventTypes.includes(et.value) ? 'selected' : ''}`}>
              <input type="checkbox" style={{ display: 'none' }} onChange={() => toggleItem(eventTypes, setEventTypes, et.value)} />
              {et.emoji} {et.value}
            </label>
          ))}
        </div>
      ),
      valid: true,
    },
  ];

  const current = steps[step];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--gradient-hero)', padding: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="onboarding-wrap" style={{ width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--brand-teal)', fontWeight: 600, marginBottom: '0.5rem' }}>
            Step {step + 1} of {steps.length}
          </div>
          <div className="onboarding-progress">
            {steps.map((_, i) => (
              <div key={i} className={`progress-step ${i <= step ? 'done' : ''}`} />
            ))}
          </div>
        </div>

        <div className="onboarding-card">
          <h2 className="font-display" style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{current.title}</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.75rem' }}>{current.subtitle}</p>

          {current.content}

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '2rem', justifyContent: 'flex-end' }}>
            {step > 0 && (
              <button className="btn btn-ghost" onClick={() => setStep(s => s - 1)}>
                ← Back
              </button>
            )}
            {step < steps.length - 1 ? (
              <button
                className="btn btn-primary"
                onClick={() => setStep(s => s + 1)}
                disabled={!current.valid}
              >
                Next →
              </button>
            ) : (
              <button className="btn btn-warm" onClick={handleFinish}>
                🚀 Find My Events
              </button>
            )}
          </div>
        </div>

        {step === 0 && (
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <button
              style={{ color: 'var(--text-muted)', fontSize: '0.82rem', textDecoration: 'underline' }}
              onClick={() => { saveOnboarding([], [], [], { location: 'Unknown' }); router.push('/home'); }}
            >
              Skip for now
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
