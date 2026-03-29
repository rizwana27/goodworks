'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';
import { useState } from 'react';
import NotifPanel from './NotifPanel';

const userNav = [
  { icon: '🏠', label: 'Home', href: '/home' },
  { icon: '🌍', label: 'Explore', href: '/search' },
  { icon: '📅', label: 'My Events', href: '/my-events' },
  { icon: '💬', label: 'Community', href: '/community' },
  { icon: '👤', label: 'Profile', href: '/profile' },
];

const orgNav = [
  { icon: '📊', label: 'Dashboard', href: '/org/dashboard' },
  { icon: '➕', label: 'Create Post', href: '/org/create-event' },
  { icon: '📋', label: 'Manage Events', href: '/org/manage' },
  { icon: '👤', label: 'Org Profile', href: '/org/profile' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { currentUser, notifications, markAllRead, logout } = useStore();
  const [notifOpen, setNotifOpen] = useState(false);

  const unread = notifications.filter(n => !n.read && n.userId === 'current-user').length;
  const nav = currentUser?.isOrg ? orgNav : userNav;

  return (
    <>
      <aside className="sidebar">
        <div className="sidebar-logo">
          ✦ <span>GoodWorks</span>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          {nav.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${pathname === item.href ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}

          <div className="nav-section-label" style={{ marginTop: '1rem' }}>You</div>

          <button
            className="nav-item"
            style={{ width: '100%', textAlign: 'left' }}
            onClick={() => { setNotifOpen(v => !v); if (!notifOpen) markAllRead(); }}
          >
            <span className="nav-icon">🔔</span>
            Notifications
            {unread > 0 && <span className="nav-badge">{unread}</span>}
          </button>

          {currentUser?.isOrg === false && (
            <Link href="/org/dashboard" className={`nav-item ${pathname === '/org/dashboard' ? 'active' : ''}`}>
              <span className="nav-icon">🏢</span>
              Switch to Org
            </Link>
          )}

          <button
            className="nav-item"
            style={{ width: '100%', textAlign: 'left', color: '#f87171' }}
            onClick={logout}
          >
            <span className="nav-icon">🚪</span>
            Log Out
          </button>
        </nav>

        <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border)' }}>
          {currentUser && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'var(--gradient-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: '0.85rem', flexShrink: 0,
              }}>
                {currentUser.name[0].toUpperCase()}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentUser.name}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentUser.email}</div>
              </div>
            </div>
          )}
        </div>
      </aside>

      {notifOpen && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 199 }} onClick={() => setNotifOpen(false)} />
          <NotifPanel onClose={() => setNotifOpen(false)} />
        </>
      )}
    </>
  );
}
