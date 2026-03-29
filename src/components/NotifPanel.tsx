'use client';
import { useStore } from '@/lib/store';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const typeIcon: Record<string, string> = {
  reminder: '⏰', match: '🎯', rsvp: '✅', badge: '🏅', general: '📢',
};

export default function NotifPanel({ onClose }: { onClose: () => void }) {
  const { notifications, markRead } = useStore();
  const myNotifs = notifications.filter(n => n.userId === 'current-user');

  return (
    <div className="notif-panel" style={{ top: '5rem', right: '1rem' }}>
      <div className="notif-header">
        <strong style={{ fontSize: '0.95rem' }}>🔔 Notifications</strong>
        <button onClick={onClose} style={{ color: 'var(--text-muted)', fontSize: '1.2rem', lineHeight: 1 }}>×</button>
      </div>
      {myNotifs.length === 0 && (
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          No notifications yet
        </div>
      )}
      {myNotifs.map(n => (
        <div
          key={n.id}
          className={`notif-item ${!n.read ? 'unread' : ''}`}
          onClick={() => markRead(n.id)}
          style={{ cursor: 'pointer' }}
        >
          {!n.read && <div className="notif-dot" />}
          {n.read && <div style={{ width: 8 }} />}
          <div>
            <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'flex-start' }}>
              <span>{typeIcon[n.type] ?? '📢'}</span>
              <span className="notif-text">{n.message}</span>
            </div>
            <div className="notif-time">{timeAgo(n.createdAt)}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
