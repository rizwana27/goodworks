'use client';
import { useMemo, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore, getBadge } from '@/lib/store';
import Sidebar from '@/components/Sidebar';
import { Confetti } from '@/components/Confetti';

export default function ProfilePage() {
  const router = useRouter();
  const { currentUser, events, logout, hydrated } = useStore();
  const [showStarConfetti, setShowStarConfetti] = useState(false);

  // All hooks before any early returns
  const now = Date.now();
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();

  const allJoined = useMemo(() => {
    if (!currentUser) return [];
    return events.filter(e => currentUser.eventsJoined.includes(e.id));
  }, [events, currentUser]);

  const pastEvents = useMemo(() => allJoined.filter(e => new Date(e.date).getTime() <= now), [allJoined, now]);
  const thisMonthEvents = useMemo(() => pastEvents.filter(e => new Date(e.date).getTime() >= monthStart), [pastEvents, monthStart]);

  const badge = getBadge(thisMonthEvents.length);
  const isStar = thisMonthEvents.length >= 5;

  // Impact calendar: last 30 days
  const calDots = useMemo(() => {
    const dots = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now - i * 86400000);
      const dayStr = d.toDateString();
      const hasEvent = pastEvents.some(e => new Date(e.date).toDateString() === dayStr);
      const isToday = i === 0;
      dots.push({ hasEvent, isToday });
    }
    return dots;
  }, [pastEvents, now]);

  useEffect(() => {
    if (hydrated && currentUser === null) router.push('/login');
  }, [hydrated, currentUser, router]);

  // Early returns AFTER all hooks
  if (!hydrated) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-page)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'var(--text-muted)' }}>Loading…</div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-page)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'var(--text-muted)' }}>Redirecting…</div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar />
      {showStarConfetti && <Confetti onDone={() => setShowStarConfetti(false)} />}

      <main className="main-content">
        {/* Profile header */}
        <div className="glass-card" style={{
          padding: '2rem', marginBottom: '1.5rem',
        }}>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'var(--gradient-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2rem', fontWeight: 800, flexShrink: 0,
              boxShadow: 'var(--shadow-teal)',
            }}>
              {currentUser.name[0].toUpperCase()}
            </div>
            <div style={{ flex: 1 }}>
              <h2 className="font-display" style={{ fontSize: '1.5rem', marginBottom: '0.25rem', color: 'var(--text-primary)' }}>
                {currentUser.name} {currentUser.age && <span style={{ fontSize: '1.1rem', color: 'var(--text-muted)', fontWeight: 600 }}>, {currentUser.age}</span>}
              </h2>
              {currentUser.bio && <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>{currentUser.bio}</p>}
              
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem', fontSize: '0.85rem', color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
                {currentUser.location && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    📍 {currentUser.location}
                  </span>
                )}
                {currentUser.school && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    🎓 {currentUser.school}
                  </span>
                )}
                {currentUser.employer && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    💼 {currentUser.employer}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {currentUser.causes.map(c => (
                  <span key={c} className="tag tag-teal">{c}</span>
                ))}
                {currentUser.streak > 0 && (
                  <span className="streak-badge">🔥 {currentUser.streak} week streak</span>
                )}
              </div>
            </div>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => router.push('/onboarding')}
            >
              ✏️ Edit Interests
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
          <div className="glass-card stat-card">
            <div className="stat-value">{pastEvents.length}</div>
            <div className="stat-label">Events Attended</div>
          </div>
          <div className="glass-card stat-card">
            <div className="stat-value" style={{ background: 'var(--gradient-warm)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              {thisMonthEvents.length}
            </div>
            <div className="stat-label">This Month</div>
          </div>
          <div className="glass-card stat-card">
            <div className="stat-value" style={{ background: 'var(--gradient-purple)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              {currentUser.savedEvents.length}
            </div>
            <div className="stat-label">Saved Events</div>
          </div>
        </div>

        {/* Badge */}
        <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h4 style={{ marginBottom: '1rem' }}>🏅 Your Badge</h4>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div
              className="glass-card badge-card"
              style={{
                background: isStar ? 'linear-gradient(135deg, rgba(251,191,36,0.2), rgba(249,115,22,0.15))' : undefined,
                border: isStar ? '1.5px solid rgba(251,191,36,0.4)' : undefined,
                cursor: isStar ? 'pointer' : 'default',
                padding: '1rem 1.5rem',
              }}
              onClick={() => isStar && setShowStarConfetti(true)}
            >
              <div className="badge-icon">{badge.emoji}</div>
              <div className="badge-label">{badge.label}</div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ marginBottom: '0.5rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                {thisMonthEvents.length < 5 ? (
                  <>
                    <strong style={{ color: 'var(--text-primary)' }}>{5 - thisMonthEvents.length} more event{5 - thisMonthEvents.length !== 1 ? 's' : ''}</strong> this month to become a Community Star ⭐
                  </>
                ) : (
                  <span style={{ color: 'var(--brand-teal)', fontWeight: 600 }}>
                    🎉 You&apos;ve attended {thisMonthEvents.length} events this month — your community appreciates you!
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.8rem' }}>
                {[
                  { label: '1–2 events', badge: 'Getting Started 🌱' },
                  { label: '3–4 events', badge: 'Active Member 🌟' },
                  { label: '5+ events', badge: 'Community Star ⭐' },
                ].map((tier, i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1, padding: '0.4rem', borderRadius: 'var(--radius-sm)', textAlign: 'center',
                      background: thisMonthEvents.length >= (i === 0 ? 1 : i === 1 ? 3 : 5) ? 'rgba(20,184,166,0.15)' : 'rgba(255,255,255,0.5)',
                      border: '1px solid var(--border)', fontSize: '0.72rem', color: 'var(--text-muted)',
                    }}
                  >
                    <div style={{ fontWeight: 600 }}>{tier.badge}</div>
                    <div style={{ opacity: 0.7 }}>{tier.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Impact calendar */}
        <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h4 style={{ marginBottom: '0.5rem' }}>📅 Impact Calendar</h4>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Last 30 days</p>
          <div className="impact-calendar" style={{ gap: 4 }}>
            {calDots.map((d, i) => (
              <div
                key={i}
                className={`cal-dot ${d.hasEvent ? 'active' : ''} ${d.isToday ? 'today' : ''}`}
                title={d.isToday ? 'Today' : d.hasEvent ? 'Event attended' : ''}
                style={{ borderRadius: 4 }}
              />
            ))}
          </div>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: 'var(--brand-teal)', display: 'inline-block' }} /> Event attended
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: 'var(--brand-orange)', display: 'inline-block' }} /> Today
            </span>
          </div>
        </div>

        {/* Causes */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h4 style={{ marginBottom: '1rem' }}>🌟 Causes You Support</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {currentUser.causes.length === 0 ? (
              <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                No causes selected yet. <button onClick={() => router.push('/onboarding')} style={{ color: 'var(--brand-teal)', fontWeight: 600 }}>Add now →</button>
              </span>
            ) : (
              currentUser.causes.map(c => (
                <span key={c} className="tag tag-teal" style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}>{c}</span>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
