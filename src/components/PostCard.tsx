'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserPost } from '@/lib/data';
import { useStore } from '@/lib/store';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const typeConfig = {
  question: { label: 'QUESTION', color: 'var(--brand-purple)', bg: 'rgba(124,58,237,0.12)', emoji: '❓' },
  help: { label: 'NEED HELP', color: '#c2410c', bg: 'rgba(249,115,22,0.12)', emoji: '🙋' },
  'community-event': { label: 'COMMUNITY', color: 'var(--brand-teal)', bg: 'rgba(13,148,136,0.12)', emoji: '📅' },
};

export default function PostCard({ post }: { post: UserPost }) {
  const router = useRouter();
  const { currentUser, upvotePost, markHelp, replyPost } = useStore();
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');

  const config = typeConfig[post.type];
  const isUpvoted = currentUser ? post.upvotes.includes(currentUser.id) : false;
  const isHelping = currentUser ? post.helpers.includes(currentUser.id) : false;

  const handleHelp = () => {
    if (!currentUser) { router.push('/login'); return; }
    markHelp(post.id);
  };

  const handleReply = () => {
    if (!replyText.trim() || !currentUser) return;
    replyPost(post.id, replyText.trim());
    setReplyText('');
    setReplyOpen(false);
  };

  return (
    <div className="card post-card">
      <div className="post-card-header">
        <div className="post-avatar">
          {post.authorName[0].toUpperCase()}
        </div>
        <div>
          <div className="post-author-name">{post.authorName}</div>
          <div className="post-meta">{timeAgo(post.createdAt)}</div>
        </div>
        <span
          className="post-type-badge"
          style={{ background: config.bg, color: config.color, border: `1px solid ${config.color}33` }}
        >
          {config.emoji} {config.label}
        </span>
      </div>

      <div className="post-card-title">
        {post.solved && <span style={{ color: 'var(--brand-teal)', marginRight: '0.4rem' }}>✅</span>}
        {post.title}
      </div>

      {post.description && (
        <div className="post-card-desc">{post.description}</div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.75rem' }}>
        {post.tags.map(tag => (
          <span key={tag} className="tag tag-teal">{tag}</span>
        ))}
        {post.location && <span className="tag tag-orange">📍 {post.location}</span>}
      </div>

      {post.type === 'help' && post.helpersNeeded && (
        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
          👥 {post.helpers.length}/{post.helpersNeeded} helpers offered
        </div>
      )}

      <div className="post-card-actions">
        {post.type === 'help' ? (
          <button
            className={`post-action-btn help-btn ${isHelping ? 'active' : ''}`}
            onClick={handleHelp}
          >
            🤝 {isHelping ? 'Helping!' : 'I Can Help'}
          </button>
        ) : (
          <button
            className={`post-action-btn ${isUpvoted ? 'active' : ''}`}
            onClick={() => { if (!currentUser) { router.push('/login'); return; } upvotePost(post.id); }}
          >
            👍 {post.upvotes.length}
          </button>
        )}

        <button
          className="post-action-btn"
          onClick={() => setReplyOpen(v => !v)}
        >
          💬 {post.replies.length > 0 ? `${post.replies.length} replies` : 'Reply'}
        </button>

        <button className="post-action-btn">🔖 Save</button>
      </div>

      {replyOpen && (
        <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
          <input
            value={replyText}
            onChange={e => setReplyText(e.target.value)}
            placeholder={post.type === 'help' ? '"Hi! I can help with this 👍"' : 'Write a reply...'}
            onKeyDown={e => e.key === 'Enter' && handleReply()}
            style={{ flex: 1, fontSize: '0.85rem', padding: '0.5rem 0.75rem' }}
          />
          <button className="btn btn-primary btn-sm" onClick={handleReply}>Send</button>
        </div>
      )}

      {replyOpen && post.replies.length > 0 && (
        <div style={{ marginTop: '0.75rem', borderTop: '1px solid var(--border)', paddingTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {post.replies.map(r => (
            <div key={r.id} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
              <div className="post-avatar" style={{ width: 28, height: 28, fontSize: '0.7rem' }}>
                {r.authorName[0]}
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{r.authorName}</div>
                <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{r.content}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
