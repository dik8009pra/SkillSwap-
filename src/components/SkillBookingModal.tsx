import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  Star,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { Booking, SkillOffer } from '../types/skillswap';
import {
  formatDateOnly,
  formatDateTime,
  formatTimeOnly,
  getAllUpcomingOrBookedSlots,
  getBookableSlots,
} from '../utils/formatters';
import { Avatar } from './Avatar';

interface SkillBookingModalProps {
  offer: SkillOffer | null;
  onClose: () => void;
}

export function SkillBookingModal({ offer, onClose }: SkillBookingModalProps) {
  const {
    state,
    activeMember,
    activeWallet,
    activeLearnerBookings,
    bookSession,
    setActiveNav,
  } = useSkillSwap();

  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const now = Date.now();

  const mentor = useMemo(() => {
    if (!offer) return null;
    return state.members.find((m) => m.id === offer.mentorId) ?? null;
  }, [offer, state.members]);

  const displaySlots = useMemo(() => {
    if (!offer) return [];
    return getAllUpcomingOrBookedSlots(offer, now);
  }, [offer, now]);

  const openSlots = useMemo(() => {
    if (!offer) return [];
    return getBookableSlots(offer, now);
  }, [offer, now]);

  useEffect(() => {
    setInlineError(null);
    setConfirmedBooking(null);
    if (offer) {
      const firstOpen = getBookableSlots(offer, Date.now())[0];
      setSelectedSlotId(firstOpen ? firstOpen.id : null);
    } else {
      setSelectedSlotId(null);
    }
  }, [offer?.id]);

  if (!offer) return null;

  const isOwnOffer = offer.mentorId === activeMember.id;
  const isFullyBooked = openSlots.length === 0;
  const activeCount = activeLearnerBookings.filter(
    (b) => b.status === 'Booked'
  ).length;
  const hasEnoughCredits = activeWallet.balance >= offer.creditCost;

  const handleConfirmBooking = () => {
    setInlineError(null);
    if (!selectedSlotId) {
      const msg = isFullyBooked
        ? 'This skill offer is fully booked with 0 open slots.'
        : 'Please select an available time slot first.';
      setInlineError(msg);
      return;
    }

    const result = bookSession(offer.id, selectedSlotId);
    if (!result.ok) {
      setInlineError(result.error ?? 'Could not complete booking.');
      return;
    }

    if (result.booking) {
      setConfirmedBooking(result.booking);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="skill-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] shadow-2xl">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-[#E8E5F3] dark:border-[#272538] flex items-start justify-between gap-4 sticky top-0 bg-white dark:bg-[#161521] z-10">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span>{offer.category}</span>
              <span aria-hidden="true">·</span>
              <span>{offer.level}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{offer.duration} minutes</span>
            </div>
            <h2
              id="skill-modal-title"
              className="font-display text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-1"
            >
              {confirmedBooking ? 'Booking Confirmed' : offer.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close skill details"
            className="p-2 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Confirmation State */}
        {confirmedBooking ? (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-start gap-4 p-4 rounded-xl bg-lime-50 dark:bg-lime-950/30 border border-lime-300 dark:border-lime-800/60">
              <CheckCircle2 className="w-6 h-6 text-lime-700 dark:text-lime-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
                  Your peer session is reserved!
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1">
                  Credits have been deducted immediately and recorded in your wallet ledger.
                </p>
              </div>
            </div>

            <div className="divide-y divide-[#E8E5F3] dark:divide-[#272538] border border-[#E8E5F3] dark:border-[#272538] rounded-xl px-5">
              <div className="py-3.5 flex items-center justify-between text-sm">
                <span className="text-zinc-500 dark:text-zinc-400">Booking ID</span>
                <span className="font-mono-tabular font-bold text-violet-700 dark:text-violet-400">
                  {confirmedBooking.id}
                </span>
              </div>
              <div className="py-3.5 flex items-center justify-between text-sm">
                <span className="text-zinc-500 dark:text-zinc-400">Skill Session</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-right">
                  {confirmedBooking.skillTitle}
                </span>
              </div>
              <div className="py-3.5 flex items-center justify-between text-sm">
                <span className="text-zinc-500 dark:text-zinc-400">Mentor</span>
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {confirmedBooking.mentorName}
                </span>
              </div>
              <div className="py-3.5 flex items-center justify-between text-sm">
                <span className="text-zinc-500 dark:text-zinc-400">Scheduled Time</span>
                <span className="font-mono-tabular font-medium text-zinc-900 dark:text-zinc-100">
                  {formatDateTime(confirmedBooking.startTime)} ({confirmedBooking.duration} min)
                </span>
              </div>
              <div className="py-3.5 flex items-center justify-between text-sm">
                <span className="text-zinc-500 dark:text-zinc-400">Credits Deducted</span>
                <span className="font-mono-tabular font-bold text-zinc-900 dark:text-zinc-100">
                  -{confirmedBooking.creditsSpent} credits (Balance: {activeWallet.balance})
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#E8E5F3] dark:border-[#272538] text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
              >
                Continue Exploring
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setActiveNav('sessions');
                }}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold transition-colors"
              >
                Go to My Sessions
              </button>
            </div>
          </div>
        ) : (
          /* Offer Details & Booking Form */
          <div className="p-6 space-y-6">
            {/* Mentor Strip */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E8E5F3] dark:border-[#272538]">
              <div className="flex items-center gap-3.5">
                <Avatar src={offer.mentorAvatar} name={offer.mentorName} size="md" />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      {offer.mentorName}
                    </p>
                    {isOwnOffer && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-100 dark:bg-violet-950/60 text-violet-800 dark:text-violet-300 text-[11px] font-semibold">
                        <UserCheck className="w-3 h-3" />
                        <span>Your Offer</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {mentor ? `${mentor.department} · ${mentor.year}` : 'Student Mentor'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-5 text-sm">
                <div>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">Rating</span>
                  <span className="font-mono-tabular font-bold text-zinc-900 dark:text-zinc-100 inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    {offer.averageRating.toFixed(1)}
                    <span className="text-xs font-normal text-zinc-400">({offer.ratingCount})</span>
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">Cost</span>
                  <span className="font-mono-tabular font-bold text-violet-700 dark:text-violet-400">
                    {offer.creditCost} Credit{offer.creditCost > 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
                What you will cover
              </h3>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {offer.description}
              </p>
            </div>

            {/* Booking Readiness Indicators */}
            <div className="flex flex-wrap items-center justify-between gap-3 py-3 px-4 rounded-xl bg-[#FAF9FE] dark:bg-[#1E1C2A] border border-[#E8E5F3] dark:border-[#2D2A40] text-xs">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-lime-700 dark:text-lime-400" />
                <span className="text-zinc-600 dark:text-zinc-300">
                  Your Balance:{' '}
                  <strong className="font-mono-tabular text-zinc-900 dark:text-zinc-100">
                    {activeWallet.balance} credits
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-4 font-mono-tabular">
                <span className={hasEnoughCredits ? 'text-lime-700 dark:text-lime-400' : 'text-red-600 dark:text-red-400'}>
                  {hasEnoughCredits ? 'Credits sufficient' : `Need ${offer.creditCost - activeWallet.balance} more`}
                </span>
                <span className="text-zinc-400">·</span>
                <span className="text-zinc-600 dark:text-zinc-300">
                  Active bookings: {activeCount}/3
                </span>
              </div>
            </div>

            {/* Time Slots Selection */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  <span>Available Slots (Next 7 Days)</span>
                </h3>
                <span className="text-xs font-mono-tabular text-zinc-500 dark:text-zinc-400">
                  {openSlots.length} open
                </span>
              </div>

              {displaySlots.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 text-center">
                  <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                    Fully Booked — No slots remaining
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    Check back later or explore another mentor in {offer.category}.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {displaySlots.map((slot) => {
                    const isPast = slot.startTime <= now;
                    const isOccupied = slot.isBooked;
                    const isSelected = selectedSlotId === slot.id;
                    const unavailable = isPast || isOccupied;

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => {
                          setSelectedSlotId(slot.id);
                          if (isOccupied) {
                            setInlineError(
                              'This time slot is already occupied by another learner. Please choose an open slot.'
                            );
                          } else if (isPast) {
                            setInlineError('Cannot book a time slot in the past.');
                          } else {
                            setInlineError(null);
                          }
                        }}
                        className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left transition-all ${
                          unavailable
                            ? 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 text-zinc-400 dark:text-zinc-500'
                            : isSelected
                            ? 'border-violet-700 dark:border-violet-500 bg-violet-50/70 dark:bg-violet-950/40 ring-1 ring-violet-700 dark:ring-violet-500'
                            : 'border-[#E8E5F3] dark:border-[#272538] hover:border-violet-400 dark:hover:border-violet-600'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 font-mono-tabular">
                            {formatDateOnly(slot.startTime)}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 flex items-center gap-1 font-mono-tabular">
                            <Clock className="w-3 h-3" />
                            <span>{formatTimeOnly(slot.startTime)}</span>
                            <span>({offer.duration}m)</span>
                          </p>
                        </div>

                        {isOccupied ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-[11px] font-semibold shrink-0">
                            <Lock className="w-3 h-3" />
                            <span>Occupied</span>
                          </span>
                        ) : isPast ? (
                          <span className="text-[11px] font-medium text-zinc-400 shrink-0">
                            Past
                          </span>
                        ) : (
                          <span
                            className={`text-[11px] font-semibold shrink-0 ${
                              isSelected
                                ? 'text-violet-700 dark:text-violet-300'
                                : 'text-lime-700 dark:text-lime-400'
                            }`}
                          >
                            {isSelected ? 'Selected' : 'Available'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Inline Validation Alert */}
            {inlineError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{inlineError}</span>
              </div>
            )}

            {/* Footer Actions */}
            <div className="pt-4 border-t border-[#E8E5F3] dark:border-[#272538] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                100% refund if cancelled 2+ hours before start · 50% (rounded down) under 2 hours.
              </p>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-[#E8E5F3] dark:border-[#272538] text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={isFullyBooked}
                  onClick={handleConfirmBooking}
                  className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                    isFullyBooked
                      ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500 cursor-not-allowed'
                      : 'bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white'
                  }`}
                >
                  {isFullyBooked
                    ? 'Fully Booked'
                    : `Confirm Booking (${offer.creditCost} Cr)`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
