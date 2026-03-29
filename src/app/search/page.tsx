'use client';
import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import Sidebar from '@/components/Sidebar';
import EventCard from '@/components/EventCard';
import { Cause, EventType } from '@/lib/data';
import { calcMatchScore } from '@/lib/store';

const CAUSES: Cause[] = ['Environment', 'Education', 'Community Service', 'Health', 'Animals', 'Arts & Culture'];
const EVENT_TYPES: EventType[] = ['Hands-on volunteering', 'Social/community', 'Fundraising', 'Awareness campaigns'];

export default function SearchPage() {
  const router = useRouter();
  const { events, currentUser } = useStore();
  const [query, setQuery] = useState('');
  const [selectedCauses, setSelectedCauses] = useState<Cause[]>([]);
  const [selectedType, setSelectedType] = useState<EventType | ''>('');
  const [selectedDate, setSelectedDate] = useState('');
  const [recommended, setRecommended] = useState(false);

  const toggleCause = (c: Cause) =>
    setSelectedCauses(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);

  const filtered = useMemo(() => {
    let result = [...events];

    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(e =>
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.organizerName.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q)
      );
    }

    if (selectedCauses.length) {
      result = result.filter(e => e.tags.some(t => selectedCauses.includes(t)));
    }

    if (selectedType) {
      result = result.filter(e => e.eventType === selectedType);
    }

    if (selectedDate) {
      const d = new Date(selectedDate).toDateString();
      result = result.filter(e => new Date(e.date).toDateString() === d);
    }

    if (recommended && currentUser) {
      result = result.filter(e => calcMatchScore(currentUser, e) > 30);
      result.sort((a, b) => calcMatchScore(currentUser, b) - calcMatchScore(currentUser, a));
    } else {
      result.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }

    return result;
  }, [events, query, selectedCauses, selectedType, selectedDate, recommended, currentUser]);

  const filteredWithScores = filtered.map(e => ({
    event: e,
    score: currentUser ? calcMatchScore(currentUser, e) : 0,
  }));

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h2 className="font-display">🌍 Explore Events</h2>
          <p>Find the perfect volunteer opportunity</p>
        </div>

        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Explore events, organizations, locations..."
            id="search-input"
          />
        </div>

        {/* Filters */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.5rem' }}>CAUSE</div>
          <div className="filter-row">
            {CAUSES.map(c => (
              <button
                key={c}
                className={`filter-chip ${selectedCauses.includes(c) ? 'active' : ''}`}
                onClick={() => toggleCause(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center', marginTop: '0.5rem' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>EVENT TYPE</div>
            <select
              className="filter-select"
              value={selectedType}
              onChange={e => setSelectedType(e.target.value as EventType | '')}
            >
              <option value="">All types</option>
              {EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>

            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>DATE</div>
            <input
              type="date"
              className="filter-select"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              style={{ width: 'auto' }}
            />

            {currentUser && (
              <label className={`filter-chip ${recommended ? 'active' : ''}`} style={{ cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  style={{ display: 'none' }}
                  checked={recommended}
                  onChange={e => setRecommended(e.target.checked)}
                />
                ⚡ Recommended for you
              </label>
            )}

            {(selectedCauses.length || selectedType || selectedDate || recommended) ? (
              <button
                className="filter-chip"
                style={{ color: '#f87171', borderColor: 'rgba(248,113,113,0.3)' }}
                onClick={() => { setSelectedCauses([]); setSelectedType(''); setSelectedDate(''); setRecommended(false); }}
              >
                ✕ Clear filters
              </button>
            ) : null}
          </div>
        </div>

        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
          {filtered.length} event{filtered.length !== 1 ? 's' : ''} found
          {recommended && ' · sorted by match'}
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <div className="empty-state-title">No events found</div>
            <p style={{ fontSize: '0.83rem', marginBottom: '1rem' }}>Try adjusting your filters or search terms.</p>
            <button className="btn btn-ghost btn-sm" onClick={() => { setQuery(''); setSelectedCauses([]); setSelectedType(''); setSelectedDate(''); }}>
              Clear all
            </button>
          </div>
        ) : (
          <div className="events-grid">
            {filteredWithScores.map(({ event, score }) => (
              <EventCard key={event.id} event={event} matchScore={score} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
