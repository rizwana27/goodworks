// ─── Types ───────────────────────────────────────────────────────────────────

export type Cause = 'Environment' | 'Education' | 'Community Service' | 'Health' | 'Animals' | 'Arts & Culture';
export type Availability = 'Weekdays' | 'Weekends' | 'Evenings';
export type EventType = 'Hands-on volunteering' | 'Social/community' | 'Fundraising' | 'Awareness campaigns';
export type RSVPType = 'open' | 'limited' | 'approval';
export type BadgeLevel = 'Getting Started' | 'Active Member' | 'Community Star';
export type PostType = 'question' | 'help' | 'community-event';
export type OrgPostType = 'event' | 'sponsorship' | 'promotion' | 'discount' | 'recruitment' | 'poll';
export type OrgEventSubtype = 'Celebration' | 'Workshop' | 'Get-together' | 'Volunteering' | 'Fundraiser' | 'Awareness Campaign';

export interface User {
  id: string;
  name: string;
  email: string;
  bio?: string;
  school?: string;
  employer?: string;
  age?: number;
  location?: string;
  avatar?: string;
  causes: Cause[];
  availability: Availability[];
  preferredEventTypes: EventType[];
  eventsJoined: string[];
  savedEvents: string[];
  following: string[];
  onboarded: boolean;
  isOrg: boolean;
  joinedAt: string;
  streak: number; // weeks active
}

export interface Organization {
  id: string;
  name: string;
  description: string;
  mission: string;
  causes: Cause[];
  avatar?: string;
  gallery?: string[];
  eventsHosted: string[];
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  location: string;
  lat?: number;
  lng?: number;
  date: string; // ISO
  endDate?: string;
  capacity?: number;
  attendees: string[];
  waitlist: string[];
  pendingApprovals: string[];
  tags: Cause[];
  eventType: EventType;
  rsvpType: RSVPType;
  organizerId: string; // user or org id
  organizerName: string;
  organizerIsOrg: boolean;
  orgEventSubtype?: OrgEventSubtype;
  createdAt: string;
  imageUrl?: string;
  approvalStatus?: Record<string, 'pending' | 'approved' | 'rejected'>;
}

export interface UserPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  type: PostType;
  title: string;
  description?: string;
  category?: string;
  tags: string[];
  location?: string;
  date?: string;
  capacity?: number;
  helpersNeeded?: number;
  upvotes: string[];
  solved: boolean;
  replies: Reply[];
  helpers: string[];
  savedBy: string[];
  createdAt: string;
}

export interface Reply {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: 'reminder' | 'match' | 'rsvp' | 'badge' | 'general';
  read: boolean;
  createdAt: string;
  eventId?: string;
}

export interface OrgPost {
  id: string;
  orgId: string;
  orgName: string;
  postType: OrgPostType;
  title: string;
  description: string;
  createdAt: string;
  // Event specific
  eventSubtype?: OrgEventSubtype;
  location?: string;
  date?: string;
  capacity?: number;
  tags?: Cause[];
  // Sponsorship
  whatNeeded?: string;
  contactMethod?: string;
  // Promotion
  brandName?: string;
  link?: string;
  // Discount
  discountCode?: string;
  expiryDate?: string;
  // Recruitment
  roleTitle?: string;
  skillsNeeded?: string;
  timeCommitment?: string;
  applyLink?: string;
  // Poll
  pollOptions?: string[];
  pollDuration?: string;
  pollVotes?: Record<string, string[]>;
}

// ─── Seed Data ───────────────────────────────────────────────────────────────

export const SEED_ORGS: Organization[] = [
  {
    id: 'org-1',
    name: 'GreenCity Initiative',
    description: 'We organize environmental cleanup events across the city.',
    mission: 'A cleaner, greener city for everyone.',
    causes: ['Environment', 'Community Service'],
    createdAt: '2024-01-01T00:00:00Z',
    eventsHosted: ['evt-1', 'evt-2'],
  },
  {
    id: 'org-2',
    name: 'BookBridge Foundation',
    description: 'Connecting students with tutors and educational resources.',
    mission: 'Education is the bridge out of poverty.',
    causes: ['Education'],
    createdAt: '2024-02-01T00:00:00Z',
    eventsHosted: ['evt-3'],
  },
  {
    id: 'org-3',
    name: 'Paws & Hearts',
    description: 'Animal shelter support and rescue coordination.',
    mission: 'Every animal deserves a loving home.',
    causes: ['Animals'],
    createdAt: '2024-03-01T00:00:00Z',
    eventsHosted: ['evt-4'],
  },
  {
    id: 'org-4',
    name: 'Community Health Alliance',
    description: 'Free health screenings and wellness events for underserved communities.',
    mission: 'Health is a right, not a privilege.',
    causes: ['Health', 'Community Service'],
    createdAt: '2024-04-01T00:00:00Z',
    eventsHosted: ['evt-5'],
  },
  {
    id: 'org-5',
    name: 'Harmony Arts Collective',
    description: 'Bringing arts programs to schools and community centers.',
    mission: 'Art transforms communities.',
    causes: ['Arts & Culture', 'Education'],
    createdAt: '2024-05-01T00:00:00Z',
    eventsHosted: ['evt-6'],
  },
];

const now = new Date();
const inHours = (h: number) => new Date(now.getTime() + h * 3600000).toISOString();
const inDays = (d: number) => new Date(now.getTime() + d * 86400000).toISOString();

export const SEED_EVENTS: Event[] = [
  {
    id: 'evt-1',
    title: 'Riverside Beach Cleanup',
    description: 'Join us for a morning of cleaning up the riverside beach. Gloves and bags provided. All ages welcome!',
    location: 'Riverside Park, Main Dock',
    lat: 40.7128, lng: -74.006,
    date: inHours(30),
    capacity: 40,
    attendees: ['user-seed-1', 'user-seed-2', 'user-seed-3'],
    waitlist: [],
    pendingApprovals: [],
    tags: ['Environment', 'Community Service'],
    eventType: 'Hands-on volunteering',
    rsvpType: 'limited',
    organizerId: 'org-1',
    organizerName: 'GreenCity Initiative',
    organizerIsOrg: true,
    orgEventSubtype: 'Volunteering',
    createdAt: inDays(-3),
    imageUrl: '/images/beach-cleanup.jpg',
  },
  {
    id: 'evt-2',
    title: 'Community Tree Planting Day',
    description: 'Help us plant 200 trees across the neighborhood. We provide tools, you bring the enthusiasm!',
    location: 'Northside Community Garden',
    lat: 40.7282, lng: -73.7949,
    date: inDays(5),
    capacity: 60,
    attendees: ['user-seed-1'],
    waitlist: [],
    pendingApprovals: [],
    tags: ['Environment'],
    eventType: 'Hands-on volunteering',
    rsvpType: 'open',
    organizerId: 'org-1',
    organizerName: 'GreenCity Initiative',
    organizerIsOrg: true,
    orgEventSubtype: 'Volunteering',
    createdAt: inDays(-5),
  },
  {
    id: 'evt-3',
    title: 'SAT Prep Workshop',
    description: 'Free SAT prep for high school juniors. Tutors from top universities will walk through math and reading strategies.',
    location: 'Central Library, Room 204',
    lat: 40.7529, lng: -73.9821,
    date: inDays(3),
    capacity: 20,
    attendees: ['user-seed-2', 'user-seed-3', 'user-seed-4', 'user-seed-5'],
    waitlist: ['user-seed-6'],
    pendingApprovals: [],
    tags: ['Education'],
    eventType: 'Hands-on volunteering',
    rsvpType: 'limited',
    organizerId: 'org-2',
    organizerName: 'BookBridge Foundation',
    organizerIsOrg: true,
    orgEventSubtype: 'Workshop',
    createdAt: inDays(-7),
  },
  {
    id: 'evt-4',
    title: 'Animal Shelter Volunteer Day',
    description: 'Come walk dogs, play with cats, and help our shelter animals socialize. Previous experience not required.',
    location: 'City Animal Shelter, 45 Maple Ave',
    lat: 40.6892, lng: -74.0445,
    date: inHours(48),
    capacity: 15,
    attendees: ['user-seed-1', 'user-seed-3'],
    waitlist: [],
    pendingApprovals: [],
    tags: ['Animals', 'Community Service'],
    eventType: 'Hands-on volunteering',
    rsvpType: 'approval',
    organizerId: 'org-3',
    organizerName: 'Paws & Hearts',
    organizerIsOrg: true,
    orgEventSubtype: 'Volunteering',
    createdAt: inDays(-4),
  },
  {
    id: 'evt-5',
    title: 'Free Health Screening Fair',
    description: 'Free blood pressure, diabetes, and vision screenings. Bring your family — no insurance needed.',
    location: 'Community Center, 300 Oak St',
    lat: 40.7282, lng: -73.7949,
    date: inDays(7),
    capacity: 100,
    attendees: [],
    waitlist: [],
    pendingApprovals: [],
    tags: ['Health', 'Community Service'],
    eventType: 'Awareness campaigns',
    rsvpType: 'open',
    organizerId: 'org-4',
    organizerName: 'Community Health Alliance',
    organizerIsOrg: true,
    orgEventSubtype: 'Awareness Campaign',
    createdAt: inDays(-2),
  },
  {
    id: 'evt-6',
    title: 'Mural Painting: Walls of Hope',
    description: 'Help paint a community mural on the side of the rec center. No art experience needed — just enthusiasm!',
    location: 'West Rec Center, 88 Park Blvd',
    lat: 40.7128, lng: -74.006,
    date: inDays(10),
    capacity: 30,
    attendees: ['user-seed-2'],
    waitlist: [],
    pendingApprovals: [],
    tags: ['Arts & Culture', 'Community Service'],
    eventType: 'Hands-on volunteering',
    rsvpType: 'limited',
    organizerId: 'org-5',
    organizerName: 'Harmony Arts Collective',
    organizerIsOrg: true,
    orgEventSubtype: 'Get-together',
    createdAt: inDays(-1),
  },
  {
    id: 'evt-7',
    title: 'Senior Center Game Night',
    description: 'Visit our local senior center for a fun game night! Play cards, board games, and enjoy great conversation.',
    location: 'Sunshine Senior Center',
    lat: 40.6892, lng: -74.0445,
    date: inHours(6),
    capacity: 25,
    attendees: ['user-seed-1', 'user-seed-2', 'user-seed-3', 'user-seed-4', 'user-seed-5', 'user-seed-6', 'user-seed-7'],
    waitlist: [],
    pendingApprovals: [],
    tags: ['Community Service', 'Health'],
    eventType: 'Social/community',
    rsvpType: 'open',
    organizerId: 'org-4',
    organizerName: 'Community Health Alliance',
    organizerIsOrg: true,
    orgEventSubtype: 'Get-together',
    createdAt: inDays(-6),
  },
  {
    id: 'evt-8',
    title: 'Food Pantry Sorting Saturday',
    description: 'Help sort and package food donations at the city food pantry. Families are welcome!',
    location: 'City Food Bank, 12 Harvest Lane',
    lat: 40.7529, lng: -73.9821,
    date: inDays(2),
    capacity: 20,
    attendees: ['user-seed-2', 'user-seed-3'],
    waitlist: [],
    pendingApprovals: [],
    tags: ['Community Service', 'Health'],
    eventType: 'Hands-on volunteering',
    rsvpType: 'limited',
    organizerId: 'org-4',
    organizerName: 'Community Health Alliance',
    organizerIsOrg: true,
    orgEventSubtype: 'Volunteering',
    createdAt: inDays(-1),
  },
  {
    id: 'evt-9',
    title: 'Youth Coding Bootcamp',
    description: 'Teach kids aged 10–14 basic coding using Scratch and Python. Volunteer instructors needed!',
    location: 'Tech Library, 5th Floor Lab',
    lat: 40.7282, lng: -73.7949,
    date: inDays(14),
    capacity: 12,
    attendees: ['user-seed-4', 'user-seed-5'],
    waitlist: [],
    pendingApprovals: [],
    tags: ['Education', 'Community Service'],
    eventType: 'Hands-on volunteering',
    rsvpType: 'approval',
    organizerId: 'org-2',
    organizerName: 'BookBridge Foundation',
    organizerIsOrg: true,
    orgEventSubtype: 'Workshop',
    createdAt: inDays(-8),
  },
  {
    id: 'evt-10',
    title: 'Charity 5K Run for Education',
    description: 'Lace up your shoes for a 5K fundraiser! All proceeds go to local school supply drives.',
    location: 'Lakefront Park, Start Line',
    lat: 40.7128, lng: -74.006,
    date: inDays(21),
    capacity: 200,
    attendees: ['user-seed-1', 'user-seed-2', 'user-seed-6'],
    waitlist: [],
    pendingApprovals: [],
    tags: ['Education', 'Health'],
    eventType: 'Fundraising',
    rsvpType: 'open',
    organizerId: 'org-2',
    organizerName: 'BookBridge Foundation',
    organizerIsOrg: true,
    orgEventSubtype: 'Fundraiser',
    createdAt: inDays(-10),
  },
];

export const SEED_POSTS: UserPost[] = [
  {
    id: 'post-1',
    authorId: 'user-seed-1',
    authorName: 'Jordan Lee',
    type: 'help',
    title: 'Need help moving a couch this Saturday!',
    description: 'I have a heavy couch that needs to go from my 3rd floor apartment to the truck. Looking for 2–3 strong helpers. I\'ll provide snacks and drinks!',
    category: 'Moving Help',
    tags: ['Moving Help'],
    location: 'Downtown, Apt 3B',
    helpersNeeded: 3,
    upvotes: ['user-seed-2', 'user-seed-3'],
    solved: false,
    replies: [],
    helpers: ['user-seed-2'],
    savedBy: [],
    createdAt: inHours(-2),
  },
  {
    id: 'post-2',
    authorId: 'user-seed-2',
    authorName: 'Maya Chen',
    type: 'question',
    title: 'What volunteer opportunities are good for beginners?',
    description: 'I\'ve never volunteered before and want to start. What are some low-pressure events I can join?',
    category: 'Event Suggestions',
    tags: ['Beginner', 'Volunteering'],
    upvotes: ['user-seed-1', 'user-seed-3', 'user-seed-4'],
    solved: true,
    replies: [
      {
        id: 'reply-1',
        authorId: 'user-seed-3',
        authorName: 'Alex Rivera',
        content: 'Beach cleanups are perfect for beginners! No experience needed and very social.',
        createdAt: inHours(-1),
      }
    ],
    helpers: [],
    savedBy: ['user-seed-1'],
    createdAt: inHours(-5),
  },
  {
    id: 'post-3',
    authorId: 'user-seed-3',
    authorName: 'Alex Rivera',
    type: 'community-event',
    title: 'Neighborhood Study Group — Sundays',
    description: 'Starting a weekly study group at the coffee shop on 5th Ave. All subjects welcome!',
    category: 'Study Group',
    tags: ['Education', 'Study Group'],
    location: 'Bean & Brew Coffee, 5th Ave',
    date: inDays(3),
    capacity: 10,
    upvotes: ['user-seed-1'],
    solved: false,
    replies: [],
    helpers: [],
    savedBy: ['user-seed-2', 'user-seed-4'],
    createdAt: inHours(-8),
  },
];

export const SEED_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-1',
    userId: 'current-user',
    message: '3 new events match your interests this week 🎯',
    type: 'match',
    read: false,
    createdAt: inHours(-1),
  },
  {
    id: 'notif-2',
    userId: 'current-user',
    message: 'Riverside Beach Cleanup starts in 6 hours! Don\'t forget to show up.',
    type: 'reminder',
    read: false,
    createdAt: inHours(-3),
    eventId: 'evt-1',
  },
  {
    id: 'notif-3',
    userId: 'current-user',
    message: 'You earned the "Active Member" badge! 🌟',
    type: 'badge',
    read: true,
    createdAt: inDays(-1),
  },
];
