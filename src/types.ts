export type CategorySlug = 'science' | 'learning' | 'sport' | 'volunteer' | 'culture';
export type Role = 'member' | 'organizer';
export type RegistrationStatus = 'going' | 'waitlist' | 'attended' | 'missed';
export type RatingPeriod = 'month' | 'half' | 'all';
export type Tier = 'bronze' | 'silver' | 'gold';

export type Tokens = { access: string; refresh: string };

export interface Category {
  id: number;
  slug: CategorySlug;
  name: string;
  color: string;
}

export interface Branch {
  id: number;
  name: string;
  city: string;
}

export interface UserBrief {
  id: number;
  name: string;
  nickname: string;
  avatar: string | null;
  branch_name: string | null;
  position: string;
}

export interface Level {
  number: number;
  title: string;
  floor: number;
  next_title: string | null;
  next_points: number | null;
  progress: number;
}

export interface Me {
  id: number;
  email: string;
  name: string;
  nickname: string;
  phone: string;
  role: Role;
  position: string;
  about: string;
  avatar: string | null;
  onboarded: boolean;
  branch: Branch | null;
  interests: Category[];
  points: number;
  level: Level;
  date_joined: string;
}

export interface MeUpdate {
  name?: string;
  nickname?: string;
  phone?: string;
  position?: string;
  about?: string;
  branch_id?: number;
  interest_ids?: number[];
  onboarded?: boolean;
}

export interface PublicProfile extends UserBrief {
  about: string;
  interests: Category[];
  points: number;
  level: Level;
  rank: number | null;
  attended: number;
  achievements: {
    created_at: string;
    achievement: { id: number; title: string; description: string; icon: string; tier: Tier };
  }[];
}

export interface PointRecord {
  id: number;
  amount: number;
  kind: string;
  title: string;
  created_at: string;
}

export interface EventItem {
  id: number;
  title: string;
  summary: string;
  description: string;
  program: { time: string; title: string }[];
  cover: string | null;
  category: Category;
  branch: Branch | null;
  format: 'offline' | 'online';
  location: string;
  starts_at: string;
  ends_at: string;
  capacity: number | null;
  points: number;
  seats_taken: number;
  waitlist_count: number;
  rating: number | null;
  my_status: RegistrationStatus | null;
  is_past: boolean;
}

export interface EventFilters {
  period?: 'upcoming' | 'past' | 'all';
  category?: CategorySlug;
  search?: string;
  mine?: 1;
}

export interface Review {
  id: number;
  user: UserBrief;
  rating: number;
  text: string;
  created_at: string;
}

export interface Participant {
  id: number;
  user: UserBrief;
  status: RegistrationStatus;
  created_at: string;
}

export interface RatingRow {
  rank: number;
  user: UserBrief;
  points: number;
  level: string | null;
  change: number | null;
}

export interface BranchRow {
  id: number;
  name: string;
  city: string;
  members: number;
  average: number;
}

export interface Achievement {
  id: number;
  code: string;
  title: string;
  description: string;
  icon: string;
  tier: Tier;
  threshold: number;
  bonus: number;
  owners: number;
  earned_at: string | null;
  progress: number;
}

export interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
  events: EventItem[];
}

export interface Chat {
  mode: 'llm' | 'builtin';
  messages: ChatMessage[];
}

export interface NotificationItem {
  id: number;
  kind: 'event' | 'achievement' | 'system';
  title: string;
  text: string;
  link: string;
  is_read: boolean;
  created_at: string;
}

export interface NewsItem {
  id: number;
  title: string;
  text: string;
  published_at: string;
}

export interface Stats {
  members: number;
  new_members: number;
  active_members: number;
  upcoming_events: number;
  upcoming_registrations: number;
  attended: number;
  attendance: number | null;
  rating: number | null;
  unmarked_events: number;
  months: { month: string; registered: number; attended: number }[];
  branches: { id: number; name: string; members: number; active: number; attendance: number | null }[];
  categories: { slug: string; name: string; color: string; attended: number }[];
}

export interface RegisterData {
  email: string;
  name: string;
  nickname: string;
  phone: string;
  password: string;
}

export type PickedImage = {
  uri: string;
  name: string;
  type: string;
};
