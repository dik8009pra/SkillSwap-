import React, { useMemo, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Compass,
  Star,
  X,
  XCircle,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { Booking, BookingStatus } from '../types/skillswap';
import { formatDateTime } from '../utils/formatters';
import { Avatar } from './Avatar';

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

export function SessionsPage() {
  const {
    activeMember,
    activeLearnerBookings,
    cancelBooking,
    rateBooking,
    setActiveNav,
  } = useSkillSwap();

  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [ratingTarget, setRatingTarget] = useState<Booking | null>(null);
  const [selectedStars, setSelectedStars] = useState<number>(5);
  const [reviewText, setReviewText] = useState('');

  const filteredBookings = useMemo(() => {
    return activeLearnerBookings.filter((b) =>
      statusFilter === 'All' ? true : b.status === statusFilter
    );
  }, [activeLearnerBookings, statusFilter]);

  const counts = useMemo(() => {
    return {
      All: activeLearnerBookings.length,
      Booked: activeLearnerBookings.filter((b) => b.status === 'Booked').length,
      Completed: activeLearnerBookings.filter((b) => b.status === 'Completed').length,
      Cancelled: activeLearnerBookings.filter((b) => b.status === 'Cancelled').length,
    };
  }, [activeLearnerBookings]);

  const now = Date.now();

  const getRefundPreview = (booking: Booking) => {
    const timeRemaining = booking.startTime - now;
    if (timeRemaining <= 0) {
      return { hasStarted: true, isFull: false, refund: 0 };
    }
    const isFull = timeRemaining >= TWO_HOURS_MS;
    const refund = isFull
      ? booking.creditsSpent
      : Math.floor(booking.creditsSpent * 0.5);
    return { hasStarted: false, isFull, refund };
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight">
            My Learning Sessions
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Track upcoming workshops, cancel with transparent credit refunds, and rate completed sessions for {activeMember.name}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveNav('explore')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Compass className="w-4 h-4" />
          <span>Book New Session</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(['All', 'Booked', 'Completed', 'Cancelled'] as const).map((status) => {
          const label = status === 'Booked' ? 'Upcoming' : status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === status
                  ? 'bg-violet-700 text-white dark:bg-violet-600'
                  : 'bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] text-zinc-600 dark:text-zinc-300 hover:bg-violet-50 dark:hover:bg-zinc-800'
              }`}
            >
              <span>{label}</span>
              <span className="ml-1.5 font-mono-tabular opacity-80">({counts[status]})</span>
            </button>
          );
        })}
      </div>

      {/* Sessions List */}
      {filteredBookings.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] py-14 px-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400 flex items-center justify-center mx-auto mb-3">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-100">
            No {statusFilter === 'All' ? '' : statusFilter === 'Booked' ? 'upcoming ' : `${statusFilter.toLowerCase()} `}sessions found
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-md mx-auto">
            Book a peer learning session in Explore Skills to see your schedule, refunds, and ratings here.
          </p>
          <button
            type="button"
            onClick={() => setActiveNav('explore')}
            className="mt-5 px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold transition-colors"
          >
            Explore Skills
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const isBooked = booking.status === 'Booked';
            const isCompleted = booking.status === 'Completed';
            const isCancelled = booking.status === 'Cancelled';
            const hasStarted = isBooked && now >= booking.startTime;
            const hasRating = booking.rating !== null && booking.rating !== undefined;

            return (
              <article
                key={booking.id}
                className="rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <Avatar src={booking.mentorAvatar} name={booking.mentorName} size="md" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tabular text-xs font-bold text-violet-700 dark:text-violet-400">
                        {booking.id}
                      </span>
                      <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">
                        ·
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          isBooked
                            ? 'bg-violet-100 dark:bg-violet-950/60 text-violet-800 dark:text-violet-300'
                            : isCompleted
                            ? 'bg-lime-100 dark:bg-lime-950/60 text-lime-900 dark:text-lime-300'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                        }`}
                      >
                        {isBooked ? (
                          <Clock className="w-3 h-3" />
                        ) : isCompleted ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <XCircle className="w-3 h-3" />
                        )}
                        <span>{booking.status}</span>
                      </span>
                    </div>

                    <h2 className="font-display text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-50 mt-1">
                      {booking.skillTitle}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400 mt-1.5">
                      <span>Mentor: {booking.mentorName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{formatDateTime(booking.startTime)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{booking.duration} min</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular font-semibold text-zinc-800 dark:text-zinc-200">
                        {booking.creditsSpent} Credit{booking.creditsSpent > 1 ? 's' : ''}
                      </span>
                    </div>

                    {hasStarted && (
                      <p className="text-xs text-amber-700 dark:text-amber-400 mt-2">
                        Cancellation closed: this session has already started.
                      </p>
                    )}

                    {isCancelled && booking.refundAmount !== undefined && (
                      <p className="text-xs text-amber-700 dark:text-amber-400 mt-2 font-mono-tabular">
                        Refunded: +{booking.refundAmount} credit{booking.refundAmount === 1 ? '' : 's'}
                      </p>
                    )}

                    {isCompleted && hasRating && (
                      <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-2 flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-0.5 text-amber-500">
                          {Array.from({ length: booking.rating ?? 0 }).map((_, idx) => (
                            <Star key={idx} className="w-3.5 h-3.5 fill-amber-500" />
                          ))}
                        </span>
                        <span className="font-mono-tabular font-semibold">
                          Rated {booking.rating}/5
                        </span>
                        {booking.review && (
                          <span className="text-zinc-500 dark:text-zinc-400">
                            — “{booking.review}”
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Column */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {isBooked && !hasStarted && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(booking)}
                      className="px-4 py-2 rounded-xl border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      Cancel Session
                    </button>
                  )}

                  {isBooked && hasStarted && (
                    <button
                      type="button"
                      onClick={() => cancelBooking(booking.id)}
                      title="Cancellation is blocked once the session has started"
                      className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-400 dark:text-zinc-500 bg-zinc-50 dark:bg-zinc-900/50 text-xs font-semibold cursor-not-allowed whitespace-nowrap"
                    >
                      Cancellation Closed
                    </button>
                  )}

                  {isCompleted && !hasRating && (
                    <button
                      type="button"
                      onClick={() => {
                        setRatingTarget(booking);
                        setSelectedStars(5);
                        setReviewText('');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-lime-400 hover:bg-lime-300 text-lime-950 text-xs font-bold transition-colors whitespace-nowrap"
                    >
                      <Star className="w-3.5 h-3.5 fill-lime-950" />
                      <span>Rate Session</span>
                    </button>
                  )}

                  {isCompleted && hasRating && (
                    <button
                      type="button"
                      onClick={() => rateBooking(booking.id, booking.rating ?? 5)}
                      className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 whitespace-nowrap"
                      title="Already rated — click verifies duplicate rating block"
                    >
                      Rating Submitted
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/55 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] shadow-xl p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="cancel-modal-title"
                  className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50"
                >
                  Cancel Session {cancelTarget.id}?
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {cancelTarget.skillTitle} with {cancelTarget.mentorName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(() => {
              const { hasStarted, isFull, refund } = getRefundPreview(cancelTarget);
              if (hasStarted) {
                return (
                  <div className="mt-4 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                    Cancellation is closed because this session has already started.
                  </div>
                );
              }
              return (
                <div className="mt-4 p-4 rounded-xl bg-[#FAF9FE] dark:bg-[#1E1C2A] border border-[#E8E5F3] dark:border-[#2D2A40] space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400">Scheduled Start</span>
                    <span className="font-mono-tabular font-medium text-zinc-900 dark:text-zinc-100">
                      {formatDateTime(cancelTarget.startTime)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400">Policy Applied</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {isFull ? '2+ hours prior (100% refund)' : '< 2 hours prior (50% rounded down)'}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#E8E5F3] dark:border-[#2D2A40]">
                    <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                      Credits to Refund
                    </span>
                    <span className="font-mono-tabular font-bold text-lime-700 dark:text-lime-400">
                      +{refund} Credit{refund === 1 ? '' : 's'}
                    </span>
                  </div>
                </div>
              );
            })()}

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E8E5F3] dark:border-[#272538] text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
              >
                {getRefundPreview(cancelTarget).hasStarted ? 'Close' : 'Keep Booking'}
              </button>
              {!getRefundPreview(cancelTarget).hasStarted && (
                <button
                  type="button"
                  onClick={() => {
                    cancelBooking(cancelTarget.id);
                    setCancelTarget(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                >
                  Confirm Cancellation
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Rate Session Modal */}
      {ratingTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/55 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rate-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] shadow-xl p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="rate-modal-title"
                  className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50"
                >
                  Rate Your Session
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {ratingTarget.skillTitle} with {ratingTarget.mentorName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRatingTarget(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
                Select Rating (1–5 Stars)
              </p>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setSelectedStars(star)}
                    aria-label={`${star} stars`}
                    className="p-2 rounded-xl border border-[#E8E5F3] dark:border-[#272538] hover:border-amber-400 transition-colors"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= selectedStars
                          ? 'text-amber-500 fill-amber-500'
                          : 'text-zinc-300 dark:text-zinc-700'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 font-mono-tabular text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {selectedStars}/5
                </span>
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="session-review-input"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
              >
                Optional Feedback
              </label>
              <textarea
                id="session-review-input"
                rows={3}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share what helped you most in this session..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E8E5F3] dark:border-[#272538] bg-[#FAF9FE] dark:bg-[#1E1C2A] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setRatingTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E8E5F3] dark:border-[#272538] text-xs font-semibold text-zinc-700 dark:text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = rateBooking(ratingTarget.id, selectedStars, reviewText);
                  if (res.ok) setRatingTarget(null);
                }}
                className="px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold"
              >
                Submit Rating
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
