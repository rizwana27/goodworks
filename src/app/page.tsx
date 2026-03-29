'use client';
import Link from 'next/link';

const causes = [
  { emoji: '🌱', label: 'Environment', desc: 'Cleanups, tree planting & more' },
  { emoji: '📚', label: 'Education', desc: 'Tutoring, workshops & literacy' },
  { emoji: '🤝', label: 'Community', desc: 'Food pantries, senior care' },
  { emoji: '🏥', label: 'Health', desc: 'Free screenings & wellness' },
  { emoji: '🐾', label: 'Animals', desc: 'Shelter support & rescue' },
  { emoji: '🎨', label: 'Arts & Culture', desc: 'Murals, music & more' },
];

const stats = [
  { value: '2,400+', label: 'Volunteers' },
  { value: '180+', label: 'Events Posted' },
  { value: '60+', label: 'Organizations' },
  { value: '12k+', label: 'Hours Donated' },
];

export default function LandingPage() {
  return (
    <div className="hero">
      <div className="hero-orbs">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      {/* Nav */}
      <nav className="hero-nav">
        <div className="hero-nav-logo">✦ <span>GoodWorks</span></div>
        <div className="hero-nav-actions">
          <Link href="/login" className="btn btn-ghost">Log In</Link>
          <Link href="/login?signup=1" className="btn btn-primary">Get Started →</Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="hero-content">
        <div className="hero-eyebrow">✨ Your community needs you</div>
        <h1 className="hero-title font-display">
          Make a Real <span className="highlight">Difference</span> in Your Community
        </h1>
        <p className="hero-subtitle">
          Discover volunteer opportunities matched to your values. Join thousands making their neighborhoods better — one event at a time.
        </p>
        <div className="hero-cta">
          <Link href="/login?signup=1" className="btn btn-primary btn-lg">
            🚀 Start Volunteering Free
          </Link>
          <Link href="/login?org=1" className="btn btn-ghost btn-lg">
            🏢 Post Events for Free
          </Link>
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: '2.5rem', marginTop: '3.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          {stats.map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.8rem', fontWeight: 800, background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{s.value}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, marginTop: '0.15rem' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Causes section */}
      <div className="features-section">
        <div style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
          <h2 className="font-display">Find Your Cause</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
            We match you with opportunities you&apos;ll actually care about.
          </p>
        </div>
        <div className="features-grid">
          {causes.map(c => (
            <div key={c.label} className="feature-card">
              <div className="feature-icon">{c.emoji}</div>
              <div className="feature-title">{c.label}</div>
              <div className="feature-desc">{c.desc}</div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <Link href="/login?signup=1" className="btn btn-warm btn-lg">
            🎯 Get Matched Now — It&apos;s Free
          </Link>
        </div>
      </div>
    </div>
  );
}
