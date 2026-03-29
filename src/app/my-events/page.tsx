'use client';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import Sidebar from '@/components/Sidebar';
import EventCard from '@/components/EventCard';
import { calcMatchScore } from '@/lib/store';

export default function MyEventsPage() {
  const router = useRouter();
  const { events, currentUser, hydrated } = useStore();
  const [tab, setTab] = useState<'upcoming' | 'past' | 'saved'>('upcoming');

  // All hooks MUST be called before any early returns
  const now = Date.now();

  const upcoming = useMemo(() => {
    if (!currentUser) return [];
    return events
      .filter(e => currentUser.eventsJoined.includes(e.id) && new Date(e.date).getTime() > now)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [events, currentUser, now]);

  const past = useMemo(() => {
    if (!currentUser) return [];
    return events
      .filter(e => currentUser.eventsJoined.includes(e.id) && new Date(e.date).getTime() <= now)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [events, currentUser, now]);

  const saved = useMemo(() => {
    if (!currentUser) return [];
    return events.filter(e => currentUser.savedEvents.includes(e.id));
  }, [events, currentUser]);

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

  const tabs = [
    { id: 'upcoming' as const, label: '📅 Upcoming', count: upcoming.length },
    { id: 'past' as const, label: '✅ Past', count: past.length },
    { id: 'saved' as const, label: '⭐ Saved', count: saved.length },
  ];

  const currentList = tab === 'upcoming' ? upcoming : tab === 'past' ? past : saved;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h2 className="font-display">📅 My Events</h2>
          <p>Your personal volunteering journey</p>
        </div>

        {/* Mini impact summary */}
        <div className="glass-card" style={{
          padding: '1.25rem 1.5rem', marginBottom: '1.5rem',
          display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap',
        }}>
          <div>
            <div style={{ fontFamily: 'Poppins', fontSize: '2rem', fontWeight: 800, background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              {past.length}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Events attended</div>
          </div>
          <div style={{ height: 40, width: 1, background: 'var(--border)' }} />
          <div>
            <div style={{ fontFamily: 'Poppins', fontSize: '2rem', fontWeight: 800, background: 'var(--gradient-warm)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              {upcoming.length}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Upcoming</div>
          </div>
          <div style={{ height: 40, width: 1, background: 'var(--border)' }} />
          <div style={{ flex: 1, minWidth: '200px' }}>
            {past.length === 0 ? (
              <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                👀 You haven&apos;t joined anything yet.{' '}
                <button onClick={() => router.push('/home')} style={{ color: 'var(--brand-teal)', fontWeight: 600 }}>Find events →</button>
              </span>
            ) : (
              <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                🏅 You showed up {past.length} time{past.length !== 1 ? 's' : ''} — your community appreciates you!
              </span>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          {tabs.map(t => (
            <button
              key={t.id}
              className={`tab-btn ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label} {t.count > 0 && <span style={{ opacity: 0.6, fontSize: '0.8em' }}>({t.count})</span>}
            </button>
          ))}
        </div>

        {currentList.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              {tab === 'upcoming' ? '📅' : tab === 'past' ? '✅' : '⭐'}
            </div>
            <div className="empty-state-title">
              {tab === 'upcoming' ? 'No upcoming events' :
               tab === 'past' ? 'No past events yet' :
               'No saved events'}
            </div>
            <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              {tab === 'saved' ? 'Tap ☆ on any event to save it.' : 'Discover events that need you!'}
            </p>
            <button className="btn btn-primary btn-sm" onClick={() => router.push('/home')}>
              🔍 Discover Events
            </button>
          </div>
        ) : (
          <div className="events-grid">
            {currentList.map(e => (
              <EventCard key={e.id} event={e} matchScore={currentUser ? calcMatchScore(currentUser, e) : 0} />
            ))}
          </div>
        )}

        {/* Quick rejoin if past events exist */}
        {tab === 'past' && past.length > 0 && (
          <div style={{ marginTop: '2rem' }}>
            <div className="section-title" style={{ marginBottom: '1rem' }}>🔄 Join similar events</div>
            <div className="events-grid">
              {events
                .filter(e => !currentUser.eventsJoined.includes(e.id) && past.some(p => p.tags.some(t => e.tags.includes(t))))
                .slice(0, 3)
                .map(e => (
                  <EventCard key={e.id} event={e} matchScore={currentUser ? calcMatchScore(currentUser, e) : 0} />
                ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
