import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
  Clock,
  GraduationCap,
  Plus,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { SKILL_CATEGORIES, SKILL_LEVELS } from '../data/seedData';
import { SessionDuration, SkillCategory, SkillLevel } from '../types/skillswap';
import { formatDateTime, getBookableSlots } from '../utils/formatters';

function toLocalInputValue(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function MentorDeskPage() {
  const {
    state,
    activeMember,
    activeMentorBookings,
    createOffer,
    completeBooking,
  } = useSkillSwap();

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory | ''>('');
  const [level, setLevel] = useState<SkillLevel | ''>('');
  const [duration, setDuration] = useState<SessionDuration>(60);
  const [creditCost, setCreditCost] = useState<number>(2);
  const [slotInput, setSlotInput] = useState<string>(() =>
    toLocalInputValue(Date.now() + 24 * 60 * 60 * 1000)
  );
  const [slots, setSlots] = useState<number[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const myOffers = useMemo(
    () => state.offers.filter((o) => o.mentorId === activeMember.id),
    [state.offers, activeMember.id]
  );

  const now = Date.now();

  const handleAddSlot = () => {
    setFormError(null);
    if (!slotInput) {
      setFormError('Choose a date and time before adding a slot.');
      return;
    }
    const ts = new Date(slotInput).getTime();
    if (!Number.isFinite(ts) || Number.isNaN(ts)) {
      setFormError('Invalid date/time format.');
      return;
    }
    if (ts <= Date.now()) {
      setFormError('Slot must be in the future. Past time slots are rejected.');
      return;
    }
    if (ts > Date.now() + 7 * 24 * 60 * 60 * 1000) {
      setFormError('Slots must be scheduled within the next 7 days.');
      return;
    }
    if (slots.includes(ts)) {
      setFormError('That exact time slot is already in your list.');
      return;
    }
    setSlots((prev) => [...prev, ts].sort((a, b) => a - b));
  };

  const handleAddQuickSlot = (hoursAhead: number) => {
    setFormError(null);
    const d = new Date(Date.now() + hoursAhead * 60 * 60 * 1000);
    d.setMinutes(0, 0, 0);
    const ts = d.getTime();
    if (ts <= Date.now()) {
      setFormError('Quick slot must be in the future.');
      return;
    }
    if (!slots.includes(ts)) {
      setSlots((prev) => [...prev, ts].sort((a, b) => a - b));
    }
  };

  const handleCreateOffer = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const res = createOffer({
      title,
      description,
      category,
      level,
      duration,
      creditCost,
      slotTimestamps: slots,
    });

    if (!res.ok) {
      setFormError(res.error ?? 'Could not create skill offer.');
      return;
    }

    setTitle('');
    setDescription('');
    setCategory('');
    setLevel('');
    setDuration(60);
    setCreditCost(2);
    setSlots([]);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight">
          Mentor Desk
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
          Publish teaching offers for <strong className="text-zinc-900 dark:text-zinc-200">{activeMember.name}</strong> and mark started sessions complete to earn time credits.
        </p>
      </div>

      {/* Main Split: Create Offer Form + Incoming Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Create Skill Offer Form */}
        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-6">
          <div className="pb-4 border-b border-[#E8E5F3] dark:border-[#272538]">
            <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
              Create New Skill Offer
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              All fields and at least one future time slot are required
            </p>
          </div>

          <form onSubmit={handleCreateOffer} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="offer-title"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
              >
                Skill Title *
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Tailwind CSS Component Architecture"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E8E5F3] dark:border-[#272538] bg-[#FAF9FE] dark:bg-[#1E1C2A] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>

            <div>
              <label
                htmlFor="offer-desc"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
              >
                Description *
              </label>
              <textarea
                id="offer-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what learners will build or practice during this session..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E8E5F3] dark:border-[#272538] bg-[#FAF9FE] dark:bg-[#1E1C2A] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-category"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
                >
                  Category *
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SkillCategory | '')}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#E8E5F3] dark:border-[#272538] bg-[#FAF9FE] dark:bg-[#1E1C2A] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
                >
                  <option value="">Select category</option>
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-level"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
                >
                  Skill Level *
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as SkillLevel | '')}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#E8E5F3] dark:border-[#272538] bg-[#FAF9FE] dark:bg-[#1E1C2A] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
                >
                  <option value="">Select level</option>
                  {SKILL_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-duration"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
                >
                  Duration *
                </label>
                <select
                  id="offer-duration"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value) as SessionDuration)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-[#E8E5F3] dark:border-[#272538] bg-[#FAF9FE] dark:bg-[#1E1C2A] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
                >
                  <option value={30}>30 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-credits"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
                >
                  Credit Cost (1–5) *
                </label>
                <input
                  id="offer-credits"
                  type="number"
                  min={1}
                  max={5}
                  value={creditCost}
                  onChange={(e) => setCreditCost(Number(e.target.value))}
                  className="w-full px-3 py-2.5 text-sm font-mono-tabular rounded-xl border border-[#E8E5F3] dark:border-[#272538] bg-[#FAF9FE] dark:bg-[#1E1C2A] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
                />
              </div>
            </div>

            {/* Available Time Slots Builder */}
            <div className="pt-2 border-t border-[#E8E5F3] dark:border-[#272538]">
              <label
                htmlFor="offer-slot-picker"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
              >
                Available Time Slots (Next 7 Days) *
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="offer-slot-picker"
                  type="datetime-local"
                  value={slotInput}
                  onChange={(e) => setSlotInput(e.target.value)}
                  className="flex-1 min-w-0 px-3 py-2 text-xs font-mono-tabular rounded-xl border border-[#E8E5F3] dark:border-[#272538] bg-[#FAF9FE] dark:bg-[#1E1C2A] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
                />
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold hover:opacity-90 whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Slot</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => handleAddQuickSlot(24)}
                  className="text-[11px] font-medium text-violet-700 dark:text-violet-400 hover:underline"
                >
                  + Tomorrow
                </button>
                <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => handleAddQuickSlot(48)}
                  className="text-[11px] font-medium text-violet-700 dark:text-violet-400 hover:underline"
                >
                  + In 2 days
                </button>
                <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => handleAddQuickSlot(72)}
                  className="text-[11px] font-medium text-violet-700 dark:text-violet-400 hover:underline"
                >
                  + In 3 days
                </button>
              </div>

              {slots.length === 0 ? (
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2.5">
                  No slots added yet. Add at least one future time slot.
                </p>
              ) : (
                <div className="mt-3 space-y-1.5">
                  {slots.map((ts) => (
                    <div
                      key={ts}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#FAF9FE] dark:bg-[#1E1C2A] border border-[#E8E5F3] dark:border-[#2D2A40] text-xs"
                    >
                      <span className="font-mono-tabular text-zinc-800 dark:text-zinc-200">
                        {formatDateTime(ts)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSlots((prev) => prev.filter((x) => x !== ts))}
                        aria-label="Remove slot"
                        className="text-zinc-400 hover:text-red-600 dark:hover:text-red-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white text-sm font-semibold transition-colors"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>Publish Skill Offer</span>
            </button>
          </form>
        </section>

        {/* Incoming Mentor Bookings (Sorted by Start Time) */}
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E8E5F3] dark:border-[#272538] flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
                Bookings on Your Offers
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Sorted by session start time · Credits transfer only after completion
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              {activeMentorBookings.length} total
            </span>
          </div>

          {activeMentorBookings.length === 0 ? (
            <div className="py-12 px-6 text-center">
              <div className="w-11 h-11 rounded-2xl bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400 flex items-center justify-center mx-auto mb-3">
                <GraduationCap className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                No learner bookings on {activeMember.name}’s offers yet
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
                Publish a new offer on the left or switch to another demo member to book one of your sessions.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E8E5F3] dark:divide-[#272538]">
              {activeMentorBookings.map((booking) => {
                const isBooked = booking.status === 'Booked';
                const isCompleted = booking.status === 'Completed';
                const isCancelled = booking.status === 'Cancelled';
                const hasStarted = now >= booking.startTime;

                return (
                  <div
                    key={booking.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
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
                        {isBooked && (
                          <span
                            className={`text-[11px] font-medium ${
                              hasStarted
                                ? 'text-lime-700 dark:text-lime-400'
                                : 'text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {hasStarted ? '· Ready to complete' : '· Scheduled ahead'}
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 mt-1">
                        {booking.skillTitle}
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex flex-wrap items-center gap-x-2">
                        <span>Learner: <strong className="text-zinc-800 dark:text-zinc-200">{booking.learnerName}</strong></span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{formatDateTime(booking.startTime)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular font-semibold text-lime-700 dark:text-lime-400">
                          +{booking.creditsSpent} Cr payout
                        </span>
                      </p>
                    </div>

                    <div className="shrink-0">
                      {isBooked && (
                        <button
                          type="button"
                          onClick={() => completeBooking(booking.id)}
                          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                            hasStarted
                              ? 'bg-lime-400 hover:bg-lime-300 text-lime-950 font-bold'
                              : 'border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                          }`}
                        >
                          Mark Completed
                        </button>
                      )}
                      {isCompleted && (
                        <span className="text-xs font-mono-tabular font-semibold text-lime-700 dark:text-lime-400">
                          Credited +{booking.creditsSpent} Cr
                        </span>
                      )}
                      {isCancelled && (
                        <span className="text-xs text-zinc-400">Cancelled</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Published Offers by Current Mentor */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
              Your Published Offers ({myOffers.length})
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Active listings visible to peers in Explore Skills
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {myOffers.map((offer) => {
            const openSlots = getBookableSlots(offer, now).length;
            return (
              <div
                key={offer.id}
                className="rounded-xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-5 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                    <span>{offer.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{offer.level}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{offer.duration}m</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-100 mt-1.5">
                    {offer.title}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 line-clamp-2">
                    {offer.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E8E5F3] dark:border-[#272538] flex items-center justify-between text-xs font-mono-tabular">
                  <span className="inline-flex items-center gap-1 text-zinc-700 dark:text-zinc-300">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    {offer.averageRating.toFixed(1)} ({offer.ratingCount})
                  </span>
                  <span className="font-semibold text-violet-700 dark:text-violet-400">
                    {offer.creditCost} Cr · {openSlots} open
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
