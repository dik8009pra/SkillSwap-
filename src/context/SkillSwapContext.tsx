import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { createInitialState } from '../data/seedData';
import {
  AppNotification,
  Booking,
  Member,
  MemberRoadmapState,
  NavTab,
  RoadmapGoalId,
  SessionDuration,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
  ToastMessage,
  WalletTransaction,
} from '../types/skillswap';
import { getBookableSlots } from '../utils/formatters';

const STORAGE_KEY = 'skillswap_state_v2';
const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export interface ActionResult {
  ok: boolean;
  error?: string;
  booking?: Booking;
  refundAmount?: number;
}

export interface CreateOfferInput {
  title: string;
  description: string;
  category: SkillCategory | '';
  level: SkillLevel | '';
  duration: SessionDuration | number;
  creditCost: number;
  slotTimestamps: number[];
  tags?: string[];
}

export interface WalletSummary {
  startingCredits: number;
  balance: number;
  totalEarned: number;
  totalSpent: number;
  totalRefunded: number;
  transactions: WalletTransaction[];
}

interface SkillSwapContextValue {
  state: SkillSwapState;
  activeMember: Member;
  activeWallet: WalletSummary;
  activeLearnerBookings: Booking[];
  activeMentorBookings: Booking[];
  activeRoadmap: MemberRoadmapState;
  activeNotifications: AppNotification[];
  unreadNotificationCount: number;
  activeNav: NavTab;
  setActiveNav: (tab: NavTab) => void;
  toggleWallet: () => void;
  selectedOfferId: string | null;
  setSelectedOfferId: (offerId: string | null) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  getMemberWallet: (memberId: string) => WalletSummary;
  switchMember: (memberId: string) => void;
  toggleTheme: () => void;
  bookSession: (offerId: string, slotId: string) => ActionResult;
  cancelBooking: (bookingId: string) => ActionResult;
  completeBooking: (bookingId: string) => ActionResult;
  rateBooking: (bookingId: string, rating: number, review?: string) => ActionResult;
  createOffer: (input: CreateOfferInput) => ActionResult;
  selectRoadmapGoal: (goalId: RoadmapGoalId) => void;
  toggleRoadmapStep: (goalId: RoadmapGoalId, stepId: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const SkillSwapContext = createContext<SkillSwapContextValue | null>(null);

function loadPersistedState(): SkillSwapState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createInitialState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as SkillSwapState;
    if (
      !parsed ||
      !Array.isArray(parsed.members) ||
      !Array.isArray(parsed.offers) ||
      !Array.isArray(parsed.bookings) ||
      !Array.isArray(parsed.transactions)
    ) {
      const seed = createInitialState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return parsed;
  } catch {
    const seed = createInitialState();
    return seed;
  }
}

export function computeWalletForMember(
  member: Member,
  transactions: WalletTransaction[]
): WalletSummary {
  const memberTx = transactions
    .filter((tx) => tx.memberId === member.id)
    .sort((a, b) => b.timestamp - a.timestamp);

  let delta = 0;
  let totalEarned = 0;
  let totalSpent = 0;
  let totalRefunded = 0;

  for (const tx of memberTx) {
    delta += tx.amount;
    if (tx.type === 'Earning') {
      totalEarned += tx.amount;
    } else if (tx.type === 'Booking') {
      totalSpent += Math.abs(tx.amount);
    } else if (tx.type === 'Refund') {
      totalRefunded += tx.amount;
    }
  }

  return {
    startingCredits: member.startingCredits,
    balance: member.startingCredits + delta,
    totalEarned,
    totalSpent,
    totalRefunded,
    transactions: memberTx,
  };
}

const VALID_TABS: NavTab[] = [
  'overview',
  'explore',
  'wallet',
  'sessions',
  'mentor',
  'roadmap',
];

function getNavFromHash(): NavTab {
  if (typeof window === 'undefined') return 'overview';
  const raw = window.location.hash.replace(/^#/, '') as NavTab;
  return VALID_TABS.includes(raw) ? raw : 'overview';
}

export function SkillSwapProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SkillSwapState>(() => loadPersistedState());
  const [activeNav, setActiveNavState] = useState<NavTab>(() => getNavFromHash());
  const [previousNonWalletNav, setPreviousNonWalletNav] = useState<NavTab>('overview');
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Sync browser history and support Back/Forward navigation
  useEffect(() => {
    const initialTab = getNavFromHash();
    const currentState = window.history.state as { nav?: NavTab; prev?: NavTab } | null;
    if (!currentState?.nav) {
      window.history.replaceState(
        { nav: initialTab, prev: 'overview' },
        '',
        `#${initialTab}`
      );
    }

    const handlePopState = (event: PopStateEvent) => {
      const stateData = event.state as { nav?: NavTab; prev?: NavTab } | null;
      const targetNav =
        stateData?.nav && VALID_TABS.includes(stateData.nav)
          ? stateData.nav
          : getNavFromHash();

      setActiveNavState(targetNav);
      if (stateData?.prev && VALID_TABS.includes(stateData.prev) && stateData.prev !== 'wallet') {
        setPreviousNonWalletNav(stateData.prev);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const setActiveNav = useCallback(
    (tab: NavTab) => {
      if (tab === activeNav) return;
      const nextPrev = activeNav !== 'wallet' ? activeNav : previousNonWalletNav;
      setPreviousNonWalletNav(nextPrev);
      setActiveNavState(tab);
      window.history.pushState({ nav: tab, prev: nextPrev }, '', `#${tab}`);
    },
    [activeNav, previousNonWalletNav]
  );

  const toggleWallet = useCallback(() => {
    if (activeNav === 'wallet') {
      const returnTab = previousNonWalletNav !== 'wallet' ? previousNonWalletNav : 'overview';
      setActiveNavState(returnTab);
      window.history.pushState({ nav: returnTab, prev: returnTab }, '', `#${returnTab}`);
    } else {
      setPreviousNonWalletNav(activeNav);
      setActiveNavState('wallet');
      window.history.pushState({ nav: 'wallet', prev: activeNav }, '', '#wallet');
    }
  }, [activeNav, previousNonWalletNav]);

  // Persist every state change to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const activeMember = useMemo(() => {
    return (
      state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0]
    );
  }, [state.members, state.activeMemberId]);

  const getMemberWallet = useCallback(
    (memberId: string): WalletSummary => {
      const member =
        state.members.find((m) => m.id === memberId) ?? state.members[0];
      return computeWalletForMember(member, state.transactions);
    },
    [state.members, state.transactions]
  );

  const activeWallet = useMemo(
    () => getMemberWallet(activeMember.id),
    [getMemberWallet, activeMember.id]
  );

  const activeLearnerBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.learnerId === activeMember.id)
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [state.bookings, activeMember.id]);

  const activeMentorBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.mentorId === activeMember.id)
      .sort((a, b) => a.startTime - b.startTime);
  }, [state.bookings, activeMember.id]);

  const activeRoadmap: MemberRoadmapState = useMemo(() => {
    return (
      state.roadmaps[activeMember.id] ?? {
        selectedGoalId: 'web-dev',
        completedStepsByGoal: {
          'web-dev': [],
          python: [],
          java: [],
          'ui-ux': [],
          'graphic-design': [],
          'digital-marketing': [],
        },
      }
    );
  }, [state.roadmaps, activeMember.id]);

  const activeNotifications = useMemo(() => {
    return state.notifications
      .filter((n) => n.memberId === activeMember.id)
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [state.notifications, activeMember.id]);

  const unreadNotificationCount = useMemo(
    () => activeNotifications.filter((n) => !n.read).length,
    [activeNotifications]
  );

  const switchMember = useCallback(
    (memberId: string) => {
      const target = state.members.find((m) => m.id === memberId);
      if (!target) return;
      setState((prev) => ({ ...prev, activeMemberId: memberId }));
      setSelectedOfferId(null);
      pushToast({
        type: 'info',
        title: `Switched to ${target.name}`,
        message: `Viewing ${target.name}’s independent wallet, sessions, and roadmap.`,
      });
    },
    [state.members, pushToast]
  );

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const bookSession = useCallback(
    (offerId: string, slotId: string): ActionResult => {
      const now = Date.now();
      const offer = state.offers.find((o) => o.id === offerId);
      if (!offer) {
        const error = 'Selected skill offer could not be found.';
        pushToast({ type: 'error', title: 'Booking blocked', message: error });
        return { ok: false, error };
      }

      // 6. Booking own offer
      if (offer.mentorId === activeMember.id) {
        const error = 'You cannot book your own skill offer.';
        pushToast({ type: 'error', title: 'Booking blocked', message: error });
        return { ok: false, error };
      }

      // 7. Fully booked offer
      const openSlots = getBookableSlots(offer, now);
      if (openSlots.length === 0) {
        const error = 'This skill offer is currently fully booked.';
        pushToast({ type: 'error', title: 'Fully booked', message: error });
        return { ok: false, error };
      }

      const slot = offer.slots.find((s) => s.id === slotId);
      if (!slot) {
        const error = 'Please select a valid available time slot.';
        pushToast({ type: 'error', title: 'Invalid time slot', message: error });
        return { ok: false, error };
      }

      // 2. Already occupied slot
      if (slot.isBooked) {
        const error = 'This time slot is already occupied by another learner.';
        pushToast({ type: 'error', title: 'Slot occupied', message: error });
        return { ok: false, error };
      }

      // 3. Past time slot
      if (slot.startTime <= now) {
        const error = 'Cannot book a time slot in the past.';
        pushToast({ type: 'error', title: 'Past time slot', message: error });
        return { ok: false, error };
      }

      // 4. More than 3 active bookings
      const currentActiveBookings = state.bookings.filter(
        (b) => b.learnerId === activeMember.id && b.status === 'Booked'
      );
      if (currentActiveBookings.length >= 3) {
        const error =
          'Active booking limit reached (max 3). Complete or cancel an existing session first.';
        pushToast({ type: 'error', title: 'Booking limit reached', message: error });
        return { ok: false, error };
      }

      // 5. Overlapping session time (checks both learner bookings and mentor sessions)
      const newStart = slot.startTime;
      const newEnd = newStart + offer.duration * 60 * 1000;
      const activeMemberSchedule = state.bookings.filter(
        (b) =>
          b.status === 'Booked' &&
          (b.learnerId === activeMember.id || b.mentorId === activeMember.id)
      );
      const overlapping = activeMemberSchedule.find((existing) => {
        const exStart = existing.startTime;
        const exEnd = exStart + existing.duration * 60 * 1000;
        return newStart < exEnd && exStart < newEnd;
      });
      if (overlapping) {
        const conflictKind =
          overlapping.mentorId === activeMember.id
            ? 'scheduled mentoring session'
            : 'active booking';
        const error = `Time conflict: overlaps with your ${conflictKind} "${overlapping.skillTitle}" (${overlapping.id}).`;
        pushToast({ type: 'error', title: 'Overlapping session', message: error });
        return { ok: false, error };
      }

      // 1. Insufficient credits
      const wallet = getMemberWallet(activeMember.id);
      if (wallet.balance < offer.creditCost) {
        const error = `Insufficient credits: this session costs ${offer.creditCost} credits, but your balance is ${wallet.balance}.`;
        pushToast({ type: 'error', title: 'Insufficient credits', message: error });
        return { ok: false, error };
      }

      const bookingId = `BK-${state.nextBookingNumber}`;
      const newBooking: Booking = {
        id: bookingId,
        offerId: offer.id,
        skillTitle: offer.title,
        category: offer.category,
        mentorId: offer.mentorId,
        mentorName: offer.mentorName,
        mentorAvatar: offer.mentorAvatar,
        learnerId: activeMember.id,
        learnerName: activeMember.name,
        slotId: slot.id,
        startTime: slot.startTime,
        duration: offer.duration,
        creditsSpent: offer.creditCost,
        status: 'Booked',
        createdAt: now,
        rating: null,
      };

      const newTx: WalletTransaction = {
        id: `tx-${now}-${Math.random().toString(36).slice(2, 6)}`,
        memberId: activeMember.id,
        type: 'Booking',
        amount: -offer.creditCost,
        timestamp: now,
        sessionTitle: offer.title,
        bookingId,
        note: `Booked session with ${offer.mentorName}`,
      };

      const learnerNotif: AppNotification = {
        id: `notif-${now}-l`,
        memberId: activeMember.id,
        title: `Booking confirmed (${bookingId})`,
        message: `Reserved "${offer.title}" with ${offer.mentorName} for ${offer.creditCost} credits.`,
        timestamp: now,
        read: false,
        kind: 'booking',
      };

      const mentorNotif: AppNotification = {
        id: `notif-${now}-m`,
        memberId: offer.mentorId,
        title: `New student booking (${bookingId})`,
        message: `${activeMember.name} booked "${offer.title}". Credits will be awarded upon completion.`,
        timestamp: now,
        read: false,
        kind: 'booking',
      };

      setState((prev) => ({
        ...prev,
        nextBookingNumber: prev.nextBookingNumber + 1,
        offers: prev.offers.map((o) =>
          o.id === offer.id
            ? {
                ...o,
                slots: o.slots.map((s) =>
                  s.id === slot.id
                    ? { ...s, isBooked: true, bookingId }
                    : s
                ),
              }
            : o
        ),
        bookings: [newBooking, ...prev.bookings],
        transactions: [newTx, ...prev.transactions],
        notifications: [learnerNotif, mentorNotif, ...prev.notifications],
      }));

      pushToast({
        type: 'success',
        title: `Booked ${bookingId}`,
        message: `${offer.creditCost} credit${offer.creditCost > 1 ? 's' : ''} deducted. New balance: ${wallet.balance - offer.creditCost}.`,
      });

      return { ok: true, booking: newBooking };
    },
    [state.offers, state.bookings, state.nextBookingNumber, activeMember, getMemberWallet, pushToast]
  );

  const cancelBooking = useCallback(
    (bookingId: string): ActionResult => {
      const now = Date.now();
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking) {
        const error = 'Booking not found.';
        pushToast({ type: 'error', title: 'Cancellation failed', message: error });
        return { ok: false, error };
      }

      if (booking.learnerId !== activeMember.id) {
        const error = 'Only the learner who booked this session can cancel it.';
        pushToast({ type: 'error', title: 'Unauthorized', message: error });
        return { ok: false, error };
      }

      if (booking.status === 'Completed') {
        const error = 'Completed sessions cannot be cancelled.';
        pushToast({ type: 'error', title: 'Action blocked', message: error });
        return { ok: false, error };
      }

      if (booking.status === 'Cancelled') {
        const error = 'This session is already cancelled.';
        pushToast({ type: 'error', title: 'Action blocked', message: error });
        return { ok: false, error };
      }

      if (now >= booking.startTime) {
        const error =
          'Cancellation closed: this session has already started.';
        pushToast({ type: 'error', title: 'Session already started', message: error });
        return { ok: false, error };
      }

      // Refund calculation:
      // >= 2 hours before start -> 100% refund
      // < 2 hours before start -> 50% rounded down to nearest whole credit
      const timeUntilStart = booking.startTime - now;
      const isFullRefund = timeUntilStart >= TWO_HOURS_MS;
      const refundAmount = isFullRefund
        ? booking.creditsSpent
        : Math.floor(booking.creditsSpent * 0.5);

      const refundTx: WalletTransaction = {
        id: `tx-${now}-${Math.random().toString(36).slice(2, 6)}`,
        memberId: activeMember.id,
        type: 'Refund',
        amount: refundAmount,
        timestamp: now,
        sessionTitle: booking.skillTitle,
        bookingId: booking.id,
        note: isFullRefund
          ? '100% refund (cancelled 2+ hours before start)'
          : '50% rounded-down refund (cancelled <2 hours before start)',
      };

      const cancelNotif: AppNotification = {
        id: `notif-${now}-c`,
        memberId: activeMember.id,
        title: `Session cancelled (${booking.id})`,
        message: `Refunded ${refundAmount} credit${refundAmount === 1 ? '' : 's'} to your wallet. Slot reopened.`,
        timestamp: now,
        read: false,
        kind: 'refund',
      };

      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === booking.id
            ? {
                ...b,
                status: 'Cancelled',
                cancelledAt: now,
                refundAmount,
              }
            : b
        ),
        offers: prev.offers.map((o) =>
          o.id === booking.offerId
            ? {
                ...o,
                slots: o.slots.map((s) =>
                  s.id === booking.slotId
                    ? { ...s, isBooked: false, bookingId: undefined }
                    : s
                ),
              }
            : o
        ),
        transactions: [refundTx, ...prev.transactions],
        notifications: [cancelNotif, ...prev.notifications],
      }));

      pushToast({
        type: 'success',
        title: `Cancelled ${booking.id}`,
        message: `${refundAmount} credit${refundAmount === 1 ? '' : 's'} refunded (${isFullRefund ? '100%' : '50% <2h rule'}). Slot is open again.`,
      });

      return { ok: true, refundAmount };
    },
    [state.bookings, activeMember.id, pushToast]
  );

  const completeBooking = useCallback(
    (bookingId: string): ActionResult => {
      const now = Date.now();
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking) {
        const error = 'Booking record not found.';
        pushToast({ type: 'error', title: 'Completion blocked', message: error });
        return { ok: false, error };
      }

      if (booking.mentorId !== activeMember.id) {
        const error = 'Only the assigned mentor can complete this session.';
        pushToast({ type: 'error', title: 'Unauthorized', message: error });
        return { ok: false, error };
      }

      if (booking.status === 'Cancelled') {
        const error = 'Cancelled sessions cannot be marked as completed.';
        pushToast({ type: 'error', title: 'Completion blocked', message: error });
        return { ok: false, error };
      }

      if (booking.status === 'Completed') {
        const error = 'This session has already been completed.';
        pushToast({ type: 'error', title: 'Duplicate completion blocked', message: error });
        return { ok: false, error };
      }

      // Cannot complete before scheduled start time
      if (now < booking.startTime) {
        const error =
          'Cannot mark session completed before its scheduled start time.';
        pushToast({ type: 'error', title: 'Too early to complete', message: error });
        return { ok: false, error };
      }

      const earningTx: WalletTransaction = {
        id: `tx-${now}-${Math.random().toString(36).slice(2, 6)}`,
        memberId: booking.mentorId,
        type: 'Earning',
        amount: booking.creditsSpent,
        timestamp: now,
        sessionTitle: booking.skillTitle,
        bookingId: booking.id,
        note: `Completed mentoring session for ${booking.learnerName}`,
      };

      const mentorNotif: AppNotification = {
        id: `notif-${now}-me`,
        memberId: booking.mentorId,
        title: `Earned +${booking.creditsSpent} credits`,
        message: `Completed "${booking.skillTitle}" (${booking.id}) for ${booking.learnerName}.`,
        timestamp: now,
        read: false,
        kind: 'earning',
      };

      const learnerNotif: AppNotification = {
        id: `notif-${now}-le`,
        memberId: booking.learnerId,
        title: `Session completed (${booking.id})`,
        message: `${booking.mentorName} marked "${booking.skillTitle}" completed. Rate your session in My Sessions.`,
        timestamp: now,
        read: false,
        kind: 'rating',
      };

      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === booking.id
            ? { ...b, status: 'Completed', completedAt: now }
            : b
        ),
        transactions: [earningTx, ...prev.transactions],
        notifications: [mentorNotif, learnerNotif, ...prev.notifications],
      }));

      pushToast({
        type: 'success',
        title: 'Session completed',
        message: `+${booking.creditsSpent} credits added to your mentor wallet.`,
      });

      return { ok: true };
    },
    [state.bookings, activeMember.id, pushToast]
  );

  const rateBooking = useCallback(
    (bookingId: string, rating: number, review?: string): ActionResult => {
      const now = Date.now();
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking) {
        const error = 'Booking not found.';
        pushToast({ type: 'error', title: 'Rating failed', message: error });
        return { ok: false, error };
      }

      if (booking.learnerId !== activeMember.id) {
        const error = 'Only the learner can rate this session.';
        pushToast({ type: 'error', title: 'Rating blocked', message: error });
        return { ok: false, error };
      }

      if (booking.status !== 'Completed') {
        const error = 'Only completed sessions can be rated.';
        pushToast({ type: 'error', title: 'Rating blocked', message: error });
        return { ok: false, error };
      }

      if (booking.rating !== null && booking.rating !== undefined) {
        const error = 'You have already rated this completed session.';
        pushToast({ type: 'error', title: 'Duplicate rating blocked', message: error });
        return { ok: false, error };
      }

      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        const error = 'Please choose a star rating from 1 to 5.';
        pushToast({ type: 'error', title: 'Invalid rating', message: error });
        return { ok: false, error };
      }

      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === booking.id
            ? { ...b, rating, review: review?.trim() || undefined }
            : b
        ),
        offers: prev.offers.map((o) => {
          if (o.id !== booking.offerId) return o;
          const totalScore = o.averageRating * o.ratingCount + rating;
          const nextCount = o.ratingCount + 1;
          const nextAvg = Math.round((totalScore / nextCount) * 10) / 10;
          return {
            ...o,
            averageRating: nextAvg,
            ratingCount: nextCount,
          };
        }),
      }));

      pushToast({
        type: 'success',
        title: 'Rating submitted',
        message: `Rated "${booking.skillTitle}" ${rating}/5 stars. Mentor rating updated.`,
      });

      return { ok: true };
    },
    [state.bookings, activeMember.id, pushToast]
  );

  const createOffer = useCallback(
    (input: CreateOfferInput): ActionResult => {
      const now = Date.now();
      const title = input.title.trim();
      const description = input.description.trim();

      if (!title || title.length < 3) {
        const error = 'Skill title is required (at least 3 characters).';
        pushToast({ type: 'error', title: 'Validation error', message: error });
        return { ok: false, error };
      }

      if (!description || description.length < 10) {
        const error = 'Description is required (at least 10 characters).';
        pushToast({ type: 'error', title: 'Validation error', message: error });
        return { ok: false, error };
      }

      if (!input.category) {
        const error = 'Please select a skill category.';
        pushToast({ type: 'error', title: 'Validation error', message: error });
        return { ok: false, error };
      }

      if (!input.level) {
        const error = 'Please select a skill level.';
        pushToast({ type: 'error', title: 'Validation error', message: error });
        return { ok: false, error };
      }

      if (input.duration !== 30 && input.duration !== 60) {
        const error = 'Session duration must be either 30 or 60 minutes.';
        pushToast({ type: 'error', title: 'Validation error', message: error });
        return { ok: false, error };
      }

      if (
        !Number.isInteger(input.creditCost) ||
        input.creditCost < 1 ||
        input.creditCost > 5
      ) {
        const error = 'Credit cost must be a whole number between 1 and 5.';
        pushToast({ type: 'error', title: 'Validation error', message: error });
        return { ok: false, error };
      }

      if (!input.slotTimestamps || input.slotTimestamps.length === 0) {
        const error = 'Add at least one available future time slot.';
        pushToast({ type: 'error', title: 'No time slot', message: error });
        return { ok: false, error };
      }

      const uniqueTimestamps: number[] = [];
      for (const ts of input.slotTimestamps) {
        if (!Number.isFinite(ts) || Number.isNaN(ts)) {
          const error = 'One or more time slots are invalid.';
          pushToast({ type: 'error', title: 'Invalid time slot', message: error });
          return { ok: false, error };
        }
        if (ts <= now) {
          const error = 'All available time slots must be in the future.';
          pushToast({ type: 'error', title: 'Past time slot rejected', message: error });
          return { ok: false, error };
        }
        if (ts > now + SEVEN_DAYS_MS + 60 * 60 * 1000) {
          const error = 'Time slots must be scheduled within the next 7 days.';
          pushToast({ type: 'error', title: 'Slot too far ahead', message: error });
          return { ok: false, error };
        }
        if (!uniqueTimestamps.includes(ts)) {
          uniqueTimestamps.push(ts);
        }
      }

      const offerId = `offer-${now}-${Math.random().toString(36).slice(2, 6)}`;
      const newOffer: SkillOffer = {
        id: offerId,
        title,
        description,
        mentorId: activeMember.id,
        mentorName: activeMember.name,
        mentorAvatar: activeMember.avatar,
        category: input.category,
        level: input.level,
        duration: input.duration,
        creditCost: input.creditCost,
        averageRating: 5.0,
        ratingCount: 0,
        createdAt: now,
        tags:
          input.tags && input.tags.length > 0
            ? input.tags
            : [input.category.toLowerCase(), input.level.toLowerCase()],
        slots: uniqueTimestamps
          .sort((a, b) => a - b)
          .map((ts, idx) => ({
            id: `${offerId}-slot-${idx + 1}`,
            startTime: ts,
            isBooked: false,
          })),
      };

      setState((prev) => ({
        ...prev,
        offers: [newOffer, ...prev.offers],
      }));

      pushToast({
        type: 'success',
        title: 'Skill offer published',
        message: `"${title}" is now live in the Skill Marketplace with ${newOffer.slots.length} open slot${newOffer.slots.length > 1 ? 's' : ''}.`,
      });

      return { ok: true };
    },
    [activeMember, pushToast]
  );

  const selectRoadmapGoal = useCallback(
    (goalId: RoadmapGoalId) => {
      setState((prev) => {
        const current = prev.roadmaps[activeMember.id] ?? {
          selectedGoalId: goalId,
          completedStepsByGoal: {
            'web-dev': [],
            python: [],
            java: [],
            'ui-ux': [],
            'graphic-design': [],
            'digital-marketing': [],
          },
        };
        return {
          ...prev,
          roadmaps: {
            ...prev.roadmaps,
            [activeMember.id]: {
              ...current,
              selectedGoalId: goalId,
            },
          },
        };
      });
    },
    [activeMember.id]
  );

  const toggleRoadmapStep = useCallback(
    (goalId: RoadmapGoalId, stepId: string) => {
      setState((prev) => {
        const current = prev.roadmaps[activeMember.id] ?? {
          selectedGoalId: goalId,
          completedStepsByGoal: {
            'web-dev': [],
            python: [],
            java: [],
            'ui-ux': [],
            'graphic-design': [],
            'digital-marketing': [],
          },
        };
        const existingSteps = current.completedStepsByGoal[goalId] ?? [];
        const isDone = existingSteps.includes(stepId);
        const nextSteps = isDone
          ? existingSteps.filter((id) => id !== stepId)
          : [...existingSteps, stepId];

        return {
          ...prev,
          roadmaps: {
            ...prev.roadmaps,
            [activeMember.id]: {
              ...current,
              completedStepsByGoal: {
                ...current.completedStepsByGoal,
                [goalId]: nextSteps,
              },
            },
          },
        };
      });
    },
    [activeMember.id]
  );

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.memberId === activeMember.id ? { ...n, read: true } : n
      ),
    }));
  }, [activeMember.id]);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    setState((prev) => ({
      ...fresh,
      theme: prev.theme,
    }));
    setSelectedOfferId(null);
    pushToast({
      type: 'info',
      title: 'Demo data restored',
      message: 'All wallets, offers, bookings, and roadmaps have been reset to defaults.',
    });
  }, [pushToast]);

  const value: SkillSwapContextValue = {
    state,
    activeMember,
    activeWallet,
    activeLearnerBookings,
    activeMentorBookings,
    activeRoadmap,
    activeNotifications,
    unreadNotificationCount,
    activeNav,
    setActiveNav,
    toggleWallet,
    selectedOfferId,
    setSelectedOfferId,
    toasts,
    dismissToast,
    pushToast,
    getMemberWallet,
    switchMember,
    toggleTheme,
    bookSession,
    cancelBooking,
    completeBooking,
    rateBooking,
    createOffer,
    selectRoadmapGoal,
    toggleRoadmapStep,
    markAllNotificationsRead,
    resetDemoData,
  };

  return (
    <SkillSwapContext.Provider value={value}>
      {children}
    </SkillSwapContext.Provider>
  );
}

export function useSkillSwap() {
  const ctx = useContext(SkillSwapContext);
  if (!ctx) {
    throw new Error('useSkillSwap must be used within SkillSwapProvider');
  }
  return ctx;
}
