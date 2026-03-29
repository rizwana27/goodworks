'use client';
import { useState, useEffect, useCallback } from 'react';
import {
  User, Event, Organization, UserPost, Notification,
  SEED_EVENTS, SEED_ORGS, SEED_POSTS, SEED_NOTIFICATIONS,
  Cause, Availability, EventType,
} from './data';

// ─── Storage Helpers ─────────────────────────────────────────────────────────
function load<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function save<T>(key: string, val: T) {
  if (typeof window !== 'undefined') localStorage.setItem(key, JSON.stringify(val));
}

// ─── Store ────────────────────────────────────────────────────────────────────
interface Store {
  currentUser: User | null;
  users: User[];
  events: Event[];
  orgs: Organization[];
  posts: UserPost[];
  notifications: Notification[];
}

function initStore(): Store {
  const events = load<Event[]>('vc_events', SEED_EVENTS);
  const orgs = load<Organization[]>('vc_orgs', SEED_ORGS);
  const posts = load<UserPost[]>('vc_posts', SEED_POSTS);
  const notifications = load<Notification[]>('vc_notifications', SEED_NOTIFICATIONS);
  const users = load<User[]>('vc_users', []);
  const currentUser = load<User | null>('vc_current_user', null);
  return { events, orgs, posts, notifications, users, currentUser };
}

function persist(store: Store) {
  save('vc_events', store.events);
  save('vc_orgs', store.orgs);
  save('vc_posts', store.posts);
  save('vc_notifications', store.notifications);
  save('vc_users', store.users);
  save('vc_current_user', store.currentUser);
}

// ─── Matching Engine ─────────────────────────────────────────────────────────
export function calcMatchScore(user: User, event: Event): number {
  if (!user.causes.length) return 0;
  const causeOverlap = event.tags.filter(t => user.causes.includes(t)).length;
  const typeMatch = user.preferredEventTypes.includes(event.eventType) ? 1 : 0;
  const total = causeOverlap + typeMatch;
  const max = user.causes.length + 1;
  return Math.round((total / max) * 100);
}

export function getBadge(eventsThisMonth: number): { label: string; emoji: string } {
  if (eventsThisMonth >= 5) return { label: 'Community Star', emoji: '⭐' };
  if (eventsThisMonth >= 3) return { label: 'Active Member', emoji: '🌟' };
  if (eventsThisMonth >= 1) return { label: 'Getting Started', emoji: '🌱' };
  return { label: 'New Member', emoji: '👋' };
}

export function getSpotsStatus(event: Event): { pct: number; label: string; urgent: boolean } {
  if (!event.capacity) return { pct: 0, label: 'Open', urgent: false };
  const taken = event.attendees.length;
  const pct = taken / event.capacity;
  const left = event.capacity - taken;
  if (left === 0) return { pct: 1, label: 'Full', urgent: true };
  if (pct >= 0.7) return { pct, label: `Only ${left} left!`, urgent: true };
  if (pct >= 0.5) return { pct, label: 'Filling fast', urgent: false };
  return { pct, label: `${taken}/${event.capacity} spots`, urgent: false };
}

export function getTimeUrgency(event: Event): string | null {
  const diff = new Date(event.date).getTime() - Date.now();
  const hours = diff / 3600000;
  if (hours < 0) return 'Ended';
  if (hours < 2) return 'Starts in < 2 hours!';
  if (hours < 6) return `Starts in ${Math.round(hours)}h`;
  if (hours < 24) return 'Starting today';
  if (hours < 48) return 'Tomorrow';
  return null;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useStore() {
  const [hydrated, setHydrated] = useState(false);
  const [store, setStore] = useState<Store>(() => ({
    events: [], orgs: [], posts: [], notifications: [], users: [], currentUser: null,
  }));

  useEffect(() => {
    setStore(initStore());
    setHydrated(true);
  }, []);

  const update = useCallback((fn: (s: Store) => Store) => {
    setStore(prev => {
      const next = fn(prev);
      persist(next);
      return next;
    });
  }, []);

  const login = useCallback((email: string, name: string, isOrg = false) => {
    update(s => {
      let user = s.users.find(u => u.email === email) ?? null;
      if (!user) {
        user = {
          id: `user-${Date.now()}`,
          name, email,
          causes: [], availability: [], preferredEventTypes: [],
          eventsJoined: [], savedEvents: [], following: [],
          onboarded: false, isOrg,
          joinedAt: new Date().toISOString(),
          streak: 0,
        };
        return { ...s, users: [...s.users, user], currentUser: user };
      }
      return { ...s, currentUser: user };
    });
  }, [update]);

  const logout = useCallback(() => {
    update(s => ({ ...s, currentUser: null }));
  }, [update]);

  const saveOnboarding = useCallback((
    causes: Cause[],
    availability: Availability[],
    preferredEventTypes: EventType[],
    details?: { age?: number; location?: string; school?: string; employer?: string; bio?: string }
  ) => {
    update(s => {
      if (!s.currentUser) return s;
      const user = { 
        ...s.currentUser,
        causes, 
        availability, 
        preferredEventTypes, 
        ...details,
        onboarded: true 
      };
      return {
        ...s,
        currentUser: user,
        users: s.users.map(u => u.id === user.id ? user : u),
      };
    });
  }, [update]);

  const rsvpEvent = useCallback((eventId: string) => {
    update(s => {
      if (!s.currentUser) return s;
      const uid = s.currentUser.id;
      const events = s.events.map(e => {
        if (e.id !== eventId) return e;
        if (e.attendees.includes(uid)) {
          // Cancel
          return { ...e, attendees: e.attendees.filter(a => a !== uid) };
        }
        if (e.rsvpType === 'open') {
          return { ...e, attendees: [...e.attendees, uid] };
        }
        if (e.rsvpType === 'limited') {
          if (!e.capacity || e.attendees.length < e.capacity) {
            return { ...e, attendees: [...e.attendees, uid] };
          }
          return { ...e, waitlist: [...(e.waitlist || []), uid] };
        }
        if (e.rsvpType === 'approval') {
          return { ...e, pendingApprovals: [...(e.pendingApprovals || []), uid] };
        }
        return e;
      });
      const user = {
        ...s.currentUser!,
        eventsJoined: s.currentUser!.eventsJoined.includes(eventId)
          ? s.currentUser!.eventsJoined.filter(id => id !== eventId)
          : [...s.currentUser!.eventsJoined, eventId],
      };
      return { ...s, events, currentUser: user, users: s.users.map(u => u.id === user.id ? user : u) };
    });
  }, [update]);

  const saveEvent = useCallback((eventId: string) => {
    update(s => {
      if (!s.currentUser) return s;
      const saved = s.currentUser.savedEvents.includes(eventId)
        ? s.currentUser.savedEvents.filter(id => id !== eventId)
        : [...s.currentUser.savedEvents, eventId];
      const user = { ...s.currentUser, savedEvents: saved };
      return { ...s, currentUser: user, users: s.users.map(u => u.id === user.id ? user : u) };
    });
  }, [update]);

  const createEvent = useCallback((event: Omit<Event, 'id' | 'createdAt' | 'attendees' | 'waitlist' | 'pendingApprovals'>) => {
    update(s => {
      const newEvent: Event = {
        ...event,
        id: `evt-${Date.now()}`,
        createdAt: new Date().toISOString(),
        attendees: [],
        waitlist: [],
        pendingApprovals: [],
      };
      return { ...s, events: [newEvent, ...s.events] };
    });
  }, [update]);

  const createPost = useCallback((post: Omit<UserPost, 'id' | 'createdAt' | 'upvotes' | 'replies' | 'helpers' | 'savedBy' | 'solved'>) => {
    update(s => {
      const newPost: UserPost = {
        ...post,
        id: `post-${Date.now()}`,
        createdAt: new Date().toISOString(),
        upvotes: [],
        replies: [],
        helpers: [],
        savedBy: [],
        solved: false,
      };
      return { ...s, posts: [newPost, ...s.posts] };
    });
  }, [update]);

  const upvotePost = useCallback((postId: string) => {
    update(s => {
      if (!s.currentUser) return s;
      const uid = s.currentUser.id;
      return {
        ...s,
        posts: s.posts.map(p => {
          if (p.id !== postId) return p;
          return {
            ...p,
            upvotes: p.upvotes.includes(uid) ? p.upvotes.filter(u => u !== uid) : [...p.upvotes, uid],
          };
        }),
      };
    });
  }, [update]);

  const replyPost = useCallback((postId: string, content: string) => {
    update(s => {
      if (!s.currentUser) return s;
      return {
        ...s,
        posts: s.posts.map(p => {
          if (p.id !== postId) return p;
          return {
            ...p,
            replies: [...p.replies, {
              id: `reply-${Date.now()}`,
              authorId: s.currentUser!.id,
              authorName: s.currentUser!.name,
              content,
              createdAt: new Date().toISOString(),
            }],
          };
        }),
      };
    });
  }, [update]);

  const markHelp = useCallback((postId: string) => {
    update(s => {
      if (!s.currentUser) return s;
      const uid = s.currentUser.id;
      return {
        ...s,
        posts: s.posts.map(p => {
          if (p.id !== postId) return p;
          return {
            ...p,
            helpers: p.helpers.includes(uid) ? p.helpers.filter(h => h !== uid) : [...p.helpers, uid],
          };
        }),
      };
    });
  }, [update]);

  const markRead = useCallback((notifId: string) => {
    update(s => ({
      ...s,
      notifications: s.notifications.map(n => n.id === notifId ? { ...n, read: true } : n),
    }));
  }, [update]);

  const markAllRead = useCallback(() => {
    update(s => ({
      ...s,
      notifications: s.notifications.map(n => ({ ...n, read: true })),
    }));
  }, [update]);

  return {
    ...store,
    hydrated,
    login, logout, saveOnboarding,
    rsvpEvent, saveEvent, createEvent,
    createPost, upvotePost, replyPost, markHelp,
    markRead, markAllRead,
    calcMatchScore: (e: Event) => store.currentUser ? calcMatchScore(store.currentUser, e) : 0,
    getBadge: (n: number) => getBadge(n),
    getSpotsStatus,
    getTimeUrgency,
  };
}
