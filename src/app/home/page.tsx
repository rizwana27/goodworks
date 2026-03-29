'use client';
import { useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore, calcMatchScore, getTimeUrgency } from '@/lib/store';
import Sidebar from '@/components/Sidebar';
import EventCard from '@/components/EventCard';
import { Event } from '@/lib/data';

export default function HomePage() {
  const router = useRouter();
  const { currentUser, events, hydrated } = useStore();

  // Only redirect after store has been hydrated from localStorage
  useEffect(() => {
    if (hydrated && currentUser === null) {
      router.push('/login');
    }
  }, [hydrated, currentUser, router]);

  const scoredEvents = useMemo(() => {
    if (!currentUser) return events.map(e => ({ event: e, score: 0 }));
    return events.map(e => ({ event: e, score: calcMatchScore(currentUser, e) }));
  }, [events, currentUser]);

  const forYou = useMemo(() =>
    [...scoredEvents]
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8),
    [scoredEvents]
  );

  const happeningSoon = useMemo(() =>
    events
      .filter(e => {
        const diff = new Date(e.date).getTime() - Date.now();
        const hours = diff / 3600000;
        return hours > 0 && hours < 48;
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 6),
    [events]
  );

  const nearYou = useMemo(() =>
    events.slice(0, 6),
    [events]
  );

  const eventsThisMonth = currentUser?.eventsJoined.length ?? 0;

  if (!hydrated) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-page)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'var(--text-muted)', fontFamily: 'Nunito, sans-serif' }}>Loading…</div>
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
      <main className="main-content">
        {/* Welcome banner */}
        <div className="glass-card" style={{
          padding: '1.5rem 2rem', marginBottom: '2rem',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem',
        }}>
          <div>
            <h2 className="font-display" style={{ fontSize: '1.4rem', marginBottom: '0.25rem' }}>
              👋 Hey {currentUser?.name?.split(' ')[0] ?? 'there'}!
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {eventsThisMonth === 0
                ? 'Ready to make a difference? Your community is waiting!'
                : `You've joined ${eventsThisMonth} event${eventsThisMonth !== 1 ? 's' : ''} — you're making an impact! 🌟`}
            </p>
          </div>
          {(currentUser?.streak ?? 0) > 0 && (
            <div className="streak-badge">🔥 {currentUser.streak} week streak</div>
          )}
        </div>

        {/* For You section */}
        <div className="feed-section">
          <div className="section-header">
            <div className="section-title">🔥 For You</div>
            <button className="see-all" onClick={() => router.push('/search')}>See all →</button>
          </div>
          {forYou.length === 0 ? (
            <div className="card" style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎯</div>
              <p style={{ fontSize: '0.88rem' }}>
                Complete your{' '}
                <button onClick={() => router.push('/onboarding')} style={{ color: 'var(--teal-400)', fontWeight: 600 }}>
                  interests profile
                </button>{' '}
                to get personalized matches!
              </p>
            </div>
          ) : (
            <div className="feed-scroll">
              {forYou.map(({ event, score }) => (
                <EventCard key={event.id} event={event} matchScore={score} />
              ))}
            </div>
          )}
        </div>

        {/* Happening Soon */}
        <div className="feed-section">
          <div className="section-header">
            <div className="section-title">⏳ Happening Soon</div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Next 48 hours</span>
          </div>
          {happeningSoon.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <div className="empty-state-icon">⏳</div>
              <div className="empty-state-title">Nothing happening right now</div>
              <p style={{ fontSize: '0.83rem' }}>Check back soon for urgent events!</p>
            </div>
          ) : (
            <div className="feed-scroll">
              {happeningSoon.map(e => (
                <EventCard key={e.id} event={e} matchScore={currentUser ? calcMatchScore(currentUser, e) : 0} />
              ))}
            </div>
          )}
        </div>

        {/* Near You */}
        <div className="feed-section">
          <div className="section-header">
            <div className="section-title">📍 Near You</div>
            <button className="see-all" onClick={() => router.push('/search')}>See all →</button>
          </div>
          <div className="events-grid">
            {nearYou.map(e => (
              <EventCard key={e.id} event={e} matchScore={currentUser ? calcMatchScore(currentUser, e) : 0} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
