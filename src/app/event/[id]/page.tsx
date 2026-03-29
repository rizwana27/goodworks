'use client';
import { useParams, useRouter } from 'next/navigation';
import { useStore, getSpotsStatus, getTimeUrgency } from '@/lib/store';
import Sidebar from '@/components/Sidebar';
import { useState } from 'react';
import { Confetti, Toast } from '@/components/Confetti';

const rsvpTypeConfig = {
  open: { label: '🟢 Open RSVP', cls: 'rsvp-open', desc: 'Anyone can join instantly' },
  limited: { label: '🟡 Limited Spots', cls: 'rsvp-limited', desc: 'Capacity-based, waitlist enabled' },
  approval: { label: '🔴 Approval Required', cls: 'rsvp-approval', desc: 'Organizer approves manually' },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
    hour: 'numeric', minute: '2-digit',
  });
}

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { events, currentUser, rsvpEvent, saveEvent, calcMatchScore } = useStore();
  const [showConfetti, setShowConfetti] = useState(false);
  const [toast, setToast] = useState<{ title: string; message: string } | null>(null);
  const [shareMsg, setShareMsg] = useState('');

  const event = events.find(e => e.id === id);
  if (!event) return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <div className="empty-state-title">Event not found</div>
          <button className="btn btn-primary" onClick={() => router.push('/home')} style={{ marginTop: '1rem' }}>← Back to Home</button>
        </div>
      </main>
    </div>
  );

  const isRsvped = currentUser?.eventsJoined.includes(event.id) ?? false;
  const isSaved = currentUser?.savedEvents.includes(event.id) ?? false;
  const isWaitlisted = event.waitlist?.includes(currentUser?.id ?? '') ?? false;
  const isPending = event.pendingApprovals?.includes(currentUser?.id ?? '') ?? false;
  const spots = getSpotsStatus(event);
  const urgency = getTimeUrgency(event);
  const matchScore = currentUser ? calcMatchScore(event) : 0;
  const rsvpType = rsvpTypeConfig[event.rsvpType];
  const suggested = events.filter(e => e.id !== event.id && e.tags.some(t => event.tags.includes(t))).slice(0, 3);

  const handleRsvp = () => {
    if (!currentUser) { router.push('/login'); return; }
    const wasFirst = currentUser.eventsJoined.length === 0;
    rsvpEvent(event.id);
    if (!isRsvped) {
      if (wasFirst) setShowConfetti(true);
      setToast({
        title: wasFirst ? '🎉 First event!' : (event.rsvpType === 'approval' ? '📋 Request Sent' : '✅ RSVP Confirmed'),
        message: event.rsvpType === 'approval'
          ? 'The organizer will review your request.'
          : `You're going to "${event.title}"!`,
      });
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: event.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      setShareMsg('Link copied!');
      setTimeout(() => setShareMsg(''), 2000);
    }
  };

  const spotsBarPct = event.capacity ? (event.attendees.length / event.capacity) * 100 : 0;
  const spotsBarClass = spotsBarPct >= 70 ? 'high' : spotsBarPct >= 50 ? 'mid' : 'low';

  const eventEmojis: Record<string, string> = {
    'Volunteering': '🌿', 'Workshop': '🛠️', 'Get-together': '🤝',
    'Celebration': '🎉', 'Fundraiser': '💰', 'Awareness Campaign': '📢', 'default': '📅',
  };

  return (
    <div className="app-layout">
      <Sidebar />
      {showConfetti && <Confetti onDone={() => setShowConfetti(false)} />}
      {toast && <Toast title={toast.title} message={toast.message} onClose={() => setToast(null)} />}

      <main className="main-content">
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => router.back()}
          style={{ marginBottom: '1rem' }}
        >
          ← Back
        </button>

        {/* Event hero */}
        <div className="event-hero">
          <span style={{ fontSize: '5rem' }}>
            {eventEmojis[event.orgEventSubtype ?? ''] ?? '📅'}
          </span>
          <div className={`rsvp-type-badge ${rsvpType.cls}`}>{rsvpType.label}</div>
          {urgency && (
            <div className="urgency-chip" style={{ position: 'absolute', bottom: '1rem', left: '1rem' }}>
              ⏱ {urgency}
            </div>
          )}
        </div>

        <div className="details-grid">
          {/* Left: details */}
          <div>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.75rem' }}>
              <h1 style={{ fontSize: '1.8rem', lineHeight: 1.2 }}>{event.title}</h1>
              {matchScore > 0 && <span className="match-pill">⚡ {matchScore}% match</span>}
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              {event.tags.map(tag => (
                <span key={tag} className="tag tag-teal">{tag}</span>
              ))}
            </div>

            <div className="details-info-card">
              <div className="detail-row">
                <span className="detail-icon">🏢</span>
                <div>
                  <div className="detail-label">Organizer</div>
                  <div className="detail-value" style={{ color: 'var(--teal-400)', fontWeight: 600 }}>{event.organizerName}</div>
                </div>
              </div>
              <div className="detail-row">
                <span className="detail-icon">📅</span>
                <div>
                  <div className="detail-label">Date & Time</div>
                  <div className="detail-value">{formatDate(event.date)}</div>
                </div>
              </div>
              <div className="detail-row">
                <span className="detail-icon">📍</span>
                <div>
                  <div className="detail-label">Location</div>
                  <div className="detail-value">{event.location}</div>
                </div>
              </div>
              <div className="detail-row">
                <span className="detail-icon">🎟️</span>
                <div>
                  <div className="detail-label">RSVP Type</div>
                  <div className="detail-value">{rsvpType.desc}</div>
                </div>
              </div>
            </div>

            <div className="details-info-card">
              <h4 style={{ marginBottom: '0.75rem' }}>📋 About This Event</h4>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.95rem' }}>{event.description}</p>
            </div>

            {/* Attendees social proof */}
            {event.attendees.length > 0 && (
              <div className="details-info-card">
                <h4 style={{ marginBottom: '0.75rem' }}>👥 Attendees</h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div className="social-avatars" style={{ transform: 'scale(1.4)', transformOrigin: 'left' }}>
                    {[...Array(Math.min(5, event.attendees.length))].map((_, i) => (
                      <div key={i} className="social-avatar">{String.fromCharCode(65 + i)}</div>
                    ))}
                  </div>
                  <div style={{ marginLeft: '2rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>{event.attendees.length}</strong> going
                    {event.attendees.length >= 5 && <span style={{ color: 'var(--teal-400)', marginLeft: '0.4rem' }}>· Trending! 🔥</span>}
                  </div>
                </div>
              </div>
            )}

            {/* "People also liked" */}
            {suggested.length > 0 && (
              <div>
                <div className="section-header" style={{ marginTop: '1.5rem' }}>
                  <div className="section-title">💡 People who joined this also liked…</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {suggested.map(e => (
                    <div
                      key={e.id}
                      className="card"
                      style={{ padding: '0.9rem 1rem', cursor: 'pointer', display: 'flex', gap: '0.75rem', alignItems: 'center' }}
                      onClick={() => router.push(`/event/${e.id}`)}
                    >
                      <span style={{ fontSize: '1.5rem' }}>📅</span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{e.title}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{e.organizerName}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: RSVP sidebar */}
          <div>
            <div className="card" style={{ padding: '1.5rem', position: 'sticky', top: '1rem' }}>
              {event.capacity && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Spots</span>
                    <span style={{ fontSize: '0.85rem', color: spots.urgent ? 'var(--orange-400)' : 'var(--text-muted)' }}>{spots.label}</span>
                  </div>
                  <div className="spots-bar" style={{ height: '8px', marginBottom: '1rem' }}>
                    <div className={`spots-bar-fill ${spotsBarClass}`} style={{ width: `${spotsBarPct}%` }} />
                  </div>
                </>
              )}

              {isWaitlisted && (
                <div className="tag tag-yellow" style={{ width: '100%', justifyContent: 'center', padding: '0.5rem', marginBottom: '0.75rem', fontSize: '0.85rem' }}>
                  ⏳ You&apos;re on the waitlist
                </div>
              )}
              {isPending && (
                <div className="tag tag-orange" style={{ width: '100%', justifyContent: 'center', padding: '0.5rem', marginBottom: '0.75rem', fontSize: '0.85rem' }}>
                  📋 Approval pending
                </div>
              )}

              <button
                className={`btn ${isRsvped ? 'btn-danger' : 'btn-primary'} btn-full btn-lg`}
                onClick={handleRsvp}
                disabled={!!event.capacity && event.attendees.length >= event.capacity && !isRsvped}
                style={{ marginBottom: '0.75rem' }}
              >
                {isRsvped ? '✕ Cancel RSVP' :
                  spots.label === 'Full' ? '📋 Join Waitlist' :
                  event.rsvpType === 'approval' ? '📋 Request to Join' :
                  '✅ RSVP Now'}
              </button>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  className={`btn btn-ghost ${isSaved ? 'active' : ''}`}
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => { if (!currentUser) { router.push('/login'); return; } saveEvent(event.id); }}
                >
                  {isSaved ? '⭐ Saved' : '☆ Save'}
                </button>
                <button className="btn btn-ghost" style={{ flex: 1, justifyContent: 'center' }} onClick={handleShare}>
                  {shareMsg || '📤 Share'}
                </button>
              </div>

              <div className="divider" />

              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                <div style={{ marginBottom: '0.4rem' }}>⏰ <strong>Reminder</strong>: Auto-set for 24h & 2h before</div>
                <div>🔒 Your info is only shared with the organizer</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
