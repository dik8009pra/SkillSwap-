export type SkillCategory =
  | 'Programming'
  | 'Web Development'
  | 'Design'
  | 'Business'
  | 'Communication'
  | 'Creative Arts';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type TransactionType = 'Booking' | 'Refund' | 'Earning';

export type NavTab =
  | 'overview'
  | 'explore'
  | 'wallet'
  | 'sessions'
  | 'mentor'
  | 'roadmap';

export type RoadmapGoalId =
  | 'web-dev'
  | 'python'
  | 'java'
  | 'ui-ux'
  | 'graphic-design'
  | 'digital-marketing';

export interface Member {
  id: string;
  name: string;
  role: string;
  department: string;
  year: string;
  avatar: string;
  bio: string;
  startingCredits: number;
  skillsOfferedSummary: string[];
}

export interface TimeSlot {
  id: string;
  startTime: number; // Unix timestamp in ms
  isBooked: boolean;
  bookingId?: string;
}

export interface SkillOffer {
  id: string;
  title: string;
  description: string;
  mentorId: string;
  mentorName: string;
  mentorAvatar: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number; // 1 to 5
  averageRating: number;
  ratingCount: number;
  slots: TimeSlot[];
  createdAt: number;
  tags: string[];
}

export interface Booking {
  id: string; // e.g., BK-1001
  offerId: string;
  skillTitle: string;
  category: SkillCategory;
  mentorId: string;
  mentorName: string;
  mentorAvatar: string;
  learnerId: string;
  learnerName: string;
  slotId: string;
  startTime: number;
  duration: SessionDuration;
  creditsSpent: number;
  status: BookingStatus;
  createdAt: number;
  completedAt?: number;
  cancelledAt?: number;
  refundAmount?: number;
  rating?: number | null;
  review?: string;
}

export interface WalletTransaction {
  id: string;
  memberId: string;
  type: TransactionType;
  amount: number; // negative for Booking, positive for Refund and Earning
  timestamp: number;
  sessionTitle: string;
  bookingId: string;
  note?: string;
}

export interface RoadmapStep {
  id: string;
  order: number;
  title: string;
  description: string;
  level: SkillLevel;
  matchCategories: SkillCategory[];
  matchKeywords: string[];
}

export interface RoadmapTemplate {
  id: RoadmapGoalId;
  title: string;
  subtitle: string;
  category: SkillCategory;
  estimatedWeeks: number;
  steps: RoadmapStep[];
}

export interface MemberRoadmapState {
  selectedGoalId: RoadmapGoalId;
  completedStepsByGoal: Record<RoadmapGoalId, string[]>;
}

export interface AppNotification {
  id: string;
  memberId: string;
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  kind: 'booking' | 'refund' | 'earning' | 'rating' | 'system';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

export interface SkillSwapState {
  activeMemberId: string;
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  transactions: WalletTransaction[];
  roadmaps: Record<string, MemberRoadmapState>;
  notifications: AppNotification[];
  nextBookingNumber: number;
  theme: 'light' | 'dark';
}
