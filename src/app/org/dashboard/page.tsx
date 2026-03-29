'use client';
import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import Sidebar from '@/components/Sidebar';
import {
  Event, Cause, EventType, OrgPostType, OrgEventSubtype,
  SEED_ORGS,
} from '@/lib/data';

const ORG_POST_TYPES: { value: OrgPostType; label: string; emoji: string; desc: string }[] = [
  { value: 'event', label: 'Event', emoji: '📅', desc: 'Post a volunteer event' },
  { value: 'sponsorship', label: 'Sponsorship Request', emoji: '🤝', desc: 'Seek sponsors or partners' },
  { value: 'promotion', label: 'Promotion / Brand Feature', emoji: '📢', desc: 'Promote your org or brand' },
  { value: 'discount', label: 'Discount / Offer', emoji: '🎟️', desc: 'Share deals with the community' },
  { value: 'recruitment', label: 'Recruitment / Hiring', emoji: '🧑‍🤝‍🧑', desc: 'Find volunteers or staff' },
  { value: 'poll', label: 'Poll / Feedback', emoji: '📊', desc: 'Collect community input' },
];

const EVENT_SUBTYPES: OrgEventSubtype[] = ['Celebration', 'Workshop', 'Get-together', 'Volunteering', 'Fundraiser', 'Awareness Campaign'];
const CAUSES: Cause[] = ['Environment', 'Education', 'Community Service', 'Health', 'Animals', 'Arts & Culture'];
const EVENT_TYPES: EventType[] = ['Hands-on volunteering', 'Social/community', 'Fundraising', 'Awareness campaigns'];
const RSVP_TYPES = [
  { value: 'open' as const, label: '🟢 Open RSVP', desc: 'Anyone joins instantly' },
  { value: 'limited' as const, label: '🟡 Limited', desc: 'Set capacity + waitlist' },
  { value: 'approval' as const, label: '🔴 Approval Required', desc: 'You approve manually' },
];

export default function OrgDashboard() {
  const router = useRouter();
  const { currentUser, events, createEvent } = useStore();
  const [showCreate, setShowCreate] = useState(false);
  const [createStep, setCreateStep] = useState(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'events' | 'create'>('overview');

  // Create event form
  const [postType, setPostType] = useState<OrgPostType>('event');
  const [eventSubtype, setEventSubtype] = useState<OrgEventSubtype>('Volunteering');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [capacity, setCapacity] = useState<number | undefined>(undefined);
  const [selectedTags, setSelectedTags] = useState<Cause[]>([]);
  const [eventType, setEventType] = useState<EventType>('Hands-on volunteering');
  const [rsvpType, setRsvpType] = useState<'open' | 'limited' | 'approval'>('limited');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setImageUrl(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const org = SEED_ORGS[0]; // mock: first org is current org
  const orgEvents = useMemo(() => events.filter(e => e.organizerIsOrg), [events]);

  const toggleTag = (t: Cause) => setSelectedTags(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);

  const handleCreateEvent = () => {
    if (!title.trim() || !date) return;
    createEvent({
      title: title.trim(),
      description: desc.trim(),
      location: location.trim(),
      date,
      capacity: rsvpType === 'limited' ? capacity : undefined,
      tags: selectedTags.length ? selectedTags : ['Community Service'],
      eventType,
      rsvpType,
      organizerId: org.id,
      organizerName: org.name,
      organizerIsOrg: true,
      orgEventSubtype: eventSubtype,
      imageUrl,
    });
    // Reset
    setTitle(''); setDesc(''); setLocation(''); setDate('');
    setCapacity(undefined); setSelectedTags([]); setCreateStep(0);
    setImageUrl(undefined);
    setActiveTab('events');
  };

  const duplicateEvent = (e: Event) => {
    setTitle(e.title + ' (Copy)');
    setDesc(e.description);
    setLocation(e.location);
    setCapacity(e.capacity);
    setSelectedTags([...e.tags]);
    setEventType(e.eventType);
    setRsvpType(e.rsvpType);
    setEventSubtype(e.orgEventSubtype ?? 'Volunteering');
    setActiveTab('create');
    setCreateStep(1);
  };

  const totalAttendees = orgEvents.reduce((sum, e) => sum + e.attendees.length, 0);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        {/* Org header */}
        <div className="dashboard-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            <div style={{
              width: 64, height: 64, borderRadius: 'var(--radius-md)',
              background: 'var(--gradient-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.8rem', flexShrink: 0,
            }}>🤝</div>
            <div>
              <h2 className="font-display">{org.name}</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{org.description}</p>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
                {org.causes.map(c => <span key={c} className="tag tag-teal">{c}</span>)}
              </div>
            </div>
            <button className="btn btn-primary" style={{ marginLeft: 'auto' }} onClick={() => { setActiveTab('create'); setCreateStep(0); }}>
              ➕ Create Post
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="org-stat-row" style={{ marginBottom: '1.5rem' }}>
          {[
            { value: orgEvents.length, label: 'Events Posted', emoji: '📅' },
            { value: totalAttendees, label: 'Total Attendees', emoji: '👥' },
            { value: orgEvents.filter(e => new Date(e.date).getTime() > Date.now()).length, label: 'Upcoming', emoji: '⏳' },
          ].map(s => (
            <div key={s.label} className="card stat-card">
              <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{s.emoji}</div>
              <div className="stat-value" style={{ fontSize: '1.8rem' }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="tabs" style={{ marginBottom: '1.5rem' }}>
          {[
            { id: 'overview' as const, label: '📊 Overview' },
            { id: 'events' as const, label: '📋 Manage Events' },
            { id: 'create' as const, label: '➕ Create Post' },
          ].map(t => (
            <button key={t.id} className={`tab-btn ${activeTab === t.id ? 'active' : ''}`} onClick={() => setActiveTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {activeTab === 'overview' && (
          <div>
            <div className="section-title" style={{ marginBottom: '1rem' }}>Recent Events</div>
            <div className="events-grid">
              {orgEvents.slice(0, 4).map(e => (
                <div key={e.id} className="card" style={{ padding: '1.25rem', cursor: 'pointer' }} onClick={() => router.push(`/event/${e.id}`)}>
                  <div style={{ fontWeight: 700, marginBottom: '0.4rem' }}>{e.title}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    📅 {new Date(e.date).toLocaleDateString()} · 👥 {e.attendees.length}{e.capacity ? `/${e.capacity}` : ''} attendees
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div className={`tag ${new Date(e.date).getTime() > Date.now() ? 'tag-teal' : 'tag-orange'}`}>
                      {new Date(e.date).getTime() > Date.now() ? '🟢 Upcoming' : '✅ Past'}
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={(ev) => { ev.stopPropagation(); duplicateEvent(e); }}>
                      📋 Duplicate
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Manage Events */}
        {activeTab === 'events' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {orgEvents.map(e => (
              <div key={e.id} className="card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>{e.title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      📅 {new Date(e.date).toLocaleDateString()} · 📍 {e.location} · 👥 {e.attendees.length}{e.capacity ? `/${e.capacity}` : ''} attending
                    </div>
                    {e.waitlist?.length > 0 && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--orange-400)', marginTop: '0.25rem' }}>
                        ⏳ {e.waitlist.length} on waitlist
                      </div>
                    )}
                    {e.pendingApprovals?.length > 0 && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--purple-400)', marginTop: '0.25rem' }}>
                        📋 {e.pendingApprovals.length} pending approval
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => router.push(`/event/${e.id}`)}>👁 View</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => duplicateEvent(e)}>📋 Duplicate</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Post */}
        {activeTab === 'create' && (
          <div style={{ maxWidth: 640 }}>
            {createStep === 0 && (
              <div>
                <div className="form-label" style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>What are you creating?</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  {ORG_POST_TYPES.map(pt => (
                    <label
                      key={pt.value}
                      className={`card ${postType === pt.value ? '' : ''}`}
                      style={{
                        padding: '1rem', cursor: 'pointer', display: 'block',
                        border: postType === pt.value ? '2px solid var(--teal-500)' : '1px solid var(--border)',
                        background: postType === pt.value ? 'rgba(20,184,166,0.08)' : 'var(--bg-card)',
                        transition: 'all 0.2s',
                      }}
                    >
                      <input type="radio" style={{ display: 'none' }} onChange={() => setPostType(pt.value)} />
                      <div style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>{pt.emoji}</div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{pt.label}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{pt.desc}</div>
                    </label>
                  ))}
                </div>
                <button className="btn btn-primary" onClick={() => setCreateStep(1)}>
                  Next →
                </button>
              </div>
            )}

            {createStep === 1 && postType === 'event' && (
              <div>
                <div className="form-group">
                  <label className="form-label">Event Subtype</label>
                  <select value={eventSubtype} onChange={e => setEventSubtype(e.target.value as OrgEventSubtype)}>
                    {EVENT_SUBTYPES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Event Title *</label>
                  <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. River Cleanup Day" />
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={3} placeholder="Describe your event..." style={{ resize: 'vertical' }} />
                </div>

                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Location</label>
                    <input value={location} onChange={e => setLocation(e.target.value)} placeholder="Address or landmark" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date & Time *</label>
                    <input type="datetime-local" value={date} onChange={e => setDate(e.target.value)} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">RSVP Type</label>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {RSVP_TYPES.map(r => (
                      <label key={r.value} className={`checkbox-pill ${rsvpType === r.value ? 'selected' : ''}`}>
                        <input type="radio" style={{ display: 'none' }} onChange={() => setRsvpType(r.value)} />
                        {r.label}
                      </label>
                    ))}
                  </div>
                </div>

                {rsvpType === 'limited' && (
                  <div className="form-group">
                    <label className="form-label">Max Capacity</label>
                    <input type="number" min={1} value={capacity ?? ''} onChange={e => setCapacity(Number(e.target.value))} placeholder="e.g. 30" />
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Cause Tags</label>
                  <div className="checkbox-group">
                    {CAUSES.map(c => (
                      <label key={c} className={`checkbox-pill ${selectedTags.includes(c) ? 'selected' : ''}`}>
                        <input type="checkbox" style={{ display: 'none' }} onChange={() => toggleTag(c)} />
                        {c}
                      </label>
                    ))}
                  </div>
                  <div className="form-hint">These power the matching algorithm ⚡</div>
                </div>

                <div className="form-group">
                  <label className="form-label">Event Type</label>
                  <select value={eventType} onChange={e => setEventType(e.target.value as EventType)}>
                    {EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Event Photo <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
                  <label htmlFor="event-image-upload" style={{
                    display: 'block', cursor: 'pointer',
                    border: '2px dashed var(--border)', borderRadius: 'var(--radius-md)',
                    padding: '1.5rem', textAlign: 'center',
                    background: imageUrl ? 'transparent' : 'rgba(255,255,255,0.5)',
                    transition: 'all 0.2s',
                    overflow: 'hidden',
                  }}>
                    {imageUrl ? (
                      <div style={{ position: 'relative' }}>
                        <img src={imageUrl} alt="Event preview" style={{ width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                        <button
                          type="button"
                          onClick={(ev) => { ev.preventDefault(); setImageUrl(undefined); }}
                          style={{
                            position: 'absolute', top: 8, right: 8,
                            background: 'rgba(0,0,0,0.6)', color: '#fff',
                            border: 'none', borderRadius: '50%',
                            width: 28, height: 28, cursor: 'pointer', fontSize: '0.9rem',
                          }}
                        >✕</button>
                      </div>
                    ) : (
                      <>
                        <div style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>🖼️</div>
                        <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Click to upload event photo</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>JPG, PNG, WebP · max 5MB · recommended 1200×600</div>
                      </>
                    )}
                  </label>
                  <input
                    id="event-image-upload"
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleImageUpload}
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                  <button className="btn btn-ghost" onClick={() => setCreateStep(0)}>← Back</button>
                  <button
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={handleCreateEvent}
                    disabled={!title.trim() || !date}
                  >
                    🚀 Publish Event
                  </button>
                </div>
              </div>
            )}

            {createStep === 1 && postType !== 'event' && (
              <div>
                <div style={{
                  background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.2)',
                  borderRadius: 'var(--radius-md)', padding: '1rem', marginBottom: '1.25rem',
                }}>
                  <div style={{ fontWeight: 700 }}>{ORG_POST_TYPES.find(p => p.value === postType)?.emoji} {ORG_POST_TYPES.find(p => p.value === postType)?.label}</div>
                  {postType === 'promotion' && <div className="form-hint" style={{ color: 'var(--orange-400)' }}>⚠️ This will be labeled "Promotional content" for community trust.</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Title</label>
                  <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Post title..." />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={4} placeholder="Details..." style={{ resize: 'vertical' }} />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button className="btn btn-ghost" onClick={() => setCreateStep(0)}>← Back</button>
                  <button className="btn btn-primary" style={{ flex: 1 }} disabled={!title.trim()} onClick={() => { setTitle(''); setDesc(''); setCreateStep(0); setActiveTab('events'); }}>
                    🚀 Publish
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
