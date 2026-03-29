'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Event, Cause } from '@/lib/data';
import { useStore, getSpotsStatus, getTimeUrgency } from '@/lib/store';
import { Confetti, Toast } from './Confetti';

const causeColor: Record<Cause, string> = {
  'Environment': 'teal',
  'Education': 'purple',
  'Community Service': 'orange',
  'Health': 'pink',
  'Animals': 'green',
  'Arts & Culture': 'yellow',
};

const causeEmoji: Record<Cause, string> = {
  'Environment': '🌱',
  'Education': '📚',
  'Community Service': '🤝',
  'Health': '🏥',
  'Animals': '🐾',
  'Arts & Culture': '🎨',
};

const eventEmoji: Record<string, string> = {
  'Volunteering': '🌿', 'Workshop': '🛠️', 'Get-together': '🤝',
  'Celebration': '🎉', 'Fundraiser': '💰', 'Awareness Campaign': '📢',
  'default': '📅',
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit',
  });
}

interface EventCardProps {
  event: Event;
  matchScore?: number;
  compact?: boolean;
}

export default function EventCard({ event, matchScore, compact }: EventCardProps) {
  const router = useRouter();
  const { currentUser, rsvpEvent, saveEvent } = useStore();
  const [showConfetti, setShowConfetti] = useState(false);
  const [toast, setToast] = useState<{ title: string; message: string } | null>(null);

  const spots = getSpotsStatus(event);
  const urgency = getTimeUrgency(event);
  const isRsvped = currentUser?.eventsJoined.includes(event.id) ?? false;
  const isSaved = currentUser?.savedEvents.includes(event.id) ?? false;
  const isFirst = (currentUser?.eventsJoined.length ?? 0) === 0;
  const spotsBarWidth = spots.pct * 100;
  const spotsBarClass = spots.pct >= 0.7 ? 'high' : spots.pct >= 0.5 ? 'mid' : 'low';

  const handleRsvp = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) { router.push('/login'); return; }
    rsvpEvent(event.id);
    if (!isRsvped) {
      if (isFirst) setShowConfetti(true);
      setToast({
        title: isFirst ? '🎉 First event!' : '✅ RSVP Confirmed',
        message: isFirst
          ? 'Welcome to GoodWorks! You\'re making a difference.'
          : `You\'re going to "${event.title}"`,
      });
    }
  };

  const handleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) { router.push('/login'); return; }
    saveEvent(event.id);
  };

  return (
    <>
      {showConfetti && <Confetti onDone={() => setShowConfetti(false)} />}
      {toast && <Toast title={toast.title} message={toast.message} onClose={() => setToast(null)} />}

      <div className="card event-card" onClick={() => router.push(`/event/${event.id}`)}>
        <div className="event-card-image">
          {event.imageUrl ? (
            <img src={event.imageUrl} alt={event.title} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <span style={{ zIndex: 1 }}>
              {eventEmoji[event.orgEventSubtype ?? ''] ?? eventEmoji.default}
            </span>
          )}
          {urgency && (
            <div className="urgency-chip" style={{ position: 'absolute', top: '0.6rem', left: '0.6rem', zIndex: 2 }}>
              ⏱ {urgency}
            </div>
          )}
          <button
            onClick={handleSave}
            style={{
              position: 'absolute', top: '0.6rem', right: '0.6rem', zIndex: 2,
              width: 30, height: 30, borderRadius: '50%',
              background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(8px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.9rem', transition: 'all 0.2s',
              boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
            }}
          >
            {isSaved ? '⭐' : '☆'}
          </button>
        </div>

        <div className="event-card-body">
          <div className="event-card-meta">
            {matchScore !== undefined && matchScore > 0 && (
              <span className="match-pill">⚡ {matchScore}% match</span>
            )}
            {spots.urgent && <span className="urgency-chip">🔥 {spots.label}</span>}
          </div>

          <div className="event-card-title">{event.title}</div>
          <div className="event-card-org">{event.organizerName}</div>

          <div className="event-card-detail">
            📅 {formatDate(event.date)}
          </div>
          <div className="event-card-detail">
            📍 {event.location}
          </div>

          {event.capacity && (
            <>
              <div className="spots-bar">
                <div className={`spots-bar-fill ${spotsBarClass}`} style={{ width: `${spotsBarWidth}%` }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="social-proof">
                  <div className="social-avatars">
                    {[...Array(Math.min(3, event.attendees.length))].map((_, i) => (
                      <div key={i} className="social-avatar">{String.fromCharCode(65 + i)}</div>
                    ))}
                  </div>
                  {event.attendees.length > 0 && `${event.attendees.length} going`}
                </div>
                <span style={{ fontSize: '0.75rem', color: spots.urgent ? 'var(--brand-orange)' : 'var(--text-muted)', fontWeight: spots.urgent ? 700 : 'inherit' }}>
                  {spots.label}
                </span>
              </div>
            </>
          )}

          <div className="event-card-tags">
            {event.tags.slice(0, 3).map(tag => (
              <span key={tag} className={`tag tag-${causeColor[tag] ?? 'teal'}`}>
                {causeEmoji[tag]} {tag}
              </span>
            ))}
          </div>

          {!compact && (
            <div className="event-card-actions">
              <button
                className={`btn ${isRsvped ? 'btn-danger' : 'btn-primary'}`}
                onClick={handleRsvp}
              >
                {isRsvped ? '✕ Cancel' : (event.rsvpType === 'approval' ? '📋 Request' : '✅ RSVP')}
              </button>
              <button
                className="btn btn-ghost"
                onClick={(e) => { e.stopPropagation(); router.push(`/event/${event.id}`); }}
              >
                View Details
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
