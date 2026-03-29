'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import Sidebar from '@/components/Sidebar';
import PostCard from '@/components/PostCard';
import { PostType } from '@/lib/data';

const POST_TYPES = [
  { value: 'question' as PostType, label: '❓ Ask a Question', desc: 'Get answers from the community' },
  { value: 'help' as PostType, label: '🙋 Ask for Help', desc: 'Request local assistance' },
  { value: 'community-event' as PostType, label: '📅 Community Event', desc: 'Organize a local gathering' },
];

const QUESTION_CATS = ['Homework Help 📚', 'Career Advice 💼', 'Event Suggestions 📅', 'Local Recommendations 📍', 'General Discussion 💬'];
const HELP_CATS = ['Homework Help 📚', 'House Work 🏠', 'Moving Help 📦', 'Tech Help 💻', 'Event Setup 🎪', 'Tutoring 🎓', 'Errands 🛒', 'Pet Care 🐾', 'Elderly Assistance ❤️', 'Other'];
const EVENT_TYPES_USER = ['Garage Sale 🏷️', 'Bake Sale 🧁', 'Park Cleanup 🌱', 'Study Group 📚', 'Small Get-Together 🤝', 'Sports Game ⚽', 'Fundraiser 💰', 'Club Meeting 🧑‍🤝‍🧑', 'Workshop 🛠️'];

export default function CommunityPage() {
  const router = useRouter();
  const { currentUser, posts, createPost } = useStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filterType, setFilterType] = useState<PostType | 'all'>('all');
  const [step, setStep] = useState(0);

  // Form state
  const [selectedType, setSelectedType] = useState<PostType>('question');
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [location, setLocation] = useState('');
  const [helpersNeeded, setHelpersNeeded] = useState(2);
  const [capacity, setCapacity] = useState(20);
  const [date, setDate] = useState('');

  const resetForm = () => {
    setStep(0); setSelectedType('question'); setCategory('');
    setTitle(''); setDesc(''); setLocation('');
    setHelpersNeeded(2); setCapacity(20); setDate('');
  };

  const handleCreate = () => {
    if (!currentUser) { router.push('/login'); return; }
    if (!title.trim()) return;
    createPost({
      authorId: currentUser.id,
      authorName: currentUser.name,
      type: selectedType,
      title: title.trim(),
      description: desc.trim() || undefined,
      category,
      tags: [category].filter(Boolean),
      location: location || undefined,
      date: date || undefined,
      helpersNeeded: selectedType === 'help' ? helpersNeeded : undefined,
      capacity: selectedType === 'community-event' ? capacity : undefined,
    });
    resetForm();
    setShowCreateModal(false);
  };

  const filtered = filterType === 'all' ? posts : posts.filter(p => p.type === filterType);

  const cats = selectedType === 'question' ? QUESTION_CATS : selectedType === 'help' ? HELP_CATS : EVENT_TYPES_USER;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 className="font-display">💬 Community</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Ask, help, and connect with your neighbors</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
            ✏️ Create Post
          </button>
        </div>

        {/* Filter tabs */}
        <div className="tabs" style={{ marginBottom: '1.5rem' }}>
          {[
            { value: 'all' as const, label: '🌐 All' },
            { value: 'question' as PostType, label: '❓ Questions' },
            { value: 'help' as PostType, label: '🙋 Help' },
            { value: 'community-event' as PostType, label: '📅 Events' },
          ].map(t => (
            <button
              key={t.value}
              className={`tab-btn ${filterType === t.value ? 'active' : ''}`}
              onClick={() => setFilterType(t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">💬</div>
              <div className="empty-state-title">No posts yet</div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }} onClick={() => setShowCreateModal(true)}>
                Be the first to post!
              </button>
            </div>
          ) : (
            filtered.map(p => <PostCard key={p.id} post={p} />)
          )}
        </div>
      </main>

      {/* Create Post Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>✏️ Create Post</h3>
              <button className="modal-close" onClick={() => { resetForm(); setShowCreateModal(false); }}>×</button>
            </div>
            <div className="modal-body">

              {step === 0 && (
                <div>
                  <div className="form-label" style={{ marginBottom: '0.75rem' }}>What are you creating?</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {POST_TYPES.map(pt => (
                      <label
                        key={pt.value}
                        className={`checkbox-pill ${selectedType === pt.value ? 'selected' : ''}`}
                        style={{ justifyContent: 'flex-start', padding: '0.9rem 1.25rem' }}
                      >
                        <input type="radio" style={{ display: 'none' }} onChange={() => setSelectedType(pt.value)} />
                        <div>
                          <div style={{ fontWeight: 700 }}>{pt.label}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>{pt.desc}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                  <button className="btn btn-primary btn-full" style={{ marginTop: '1rem' }} onClick={() => setStep(1)}>
                    Next →
                  </button>
                </div>
              )}

              {step === 1 && (
                <div>
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select value={category} onChange={e => setCategory(e.target.value)}>
                      <option value="">Select category</option>
                      {cats.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">{selectedType === 'question' ? 'Your question' : 'Title'}</label>
                    <input
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      placeholder={
                        selectedType === 'question' ? 'What do you want to know?' :
                        selectedType === 'help' ? 'e.g. Need help moving a couch' :
                        'e.g. Saturday Study Group'
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Description <span style={{ color: 'var(--text-muted)' }}>(optional)</span></label>
                    <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={3} placeholder="Add more context..." style={{ resize: 'vertical' }} />
                  </div>

                  {(selectedType === 'help' || selectedType === 'community-event') && (
                    <div className="form-group">
                      <label className="form-label">Location <span style={{ color: 'var(--text-muted)' }}>(optional)</span></label>
                      <input value={location} onChange={e => setLocation(e.target.value)} placeholder="Neighborhood or address" />
                    </div>
                  )}

                  {selectedType === 'help' && (
                    <div className="form-group">
                      <label className="form-label">Helpers needed</label>
                      <input type="number" min={1} max={20} value={helpersNeeded} onChange={e => setHelpersNeeded(Number(e.target.value))} />
                    </div>
                  )}

                  {selectedType === 'community-event' && (
                    <>
                      <div className="grid-2">
                        <div className="form-group">
                          <label className="form-label">Date & Time</label>
                          <input type="datetime-local" value={date} onChange={e => setDate(e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Capacity</label>
                          <input type="number" min={1} value={capacity} onChange={e => setCapacity(Number(e.target.value))} />
                        </div>
                      </div>
                    </>
                  )}

                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                    <button className="btn btn-ghost" onClick={() => setStep(0)}>← Back</button>
                    <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleCreate} disabled={!title.trim()}>
                      🚀 Post
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
