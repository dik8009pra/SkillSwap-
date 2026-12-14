import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Clock,
  Coins,
  Compass,
  GraduationCap,
  Mail,
  Search,
  Star,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useSkillSwap } from '../context/SkillSwapContext';
import {
  FOUNDER_PROFILE,
  ROADMAP_TEMPLATES,
} from '../data/seedData';
import {
  formatDateTime,
  getBookableSlots,
  isOfferFullyBooked,
} from '../utils/formatters';
import { Avatar } from './Avatar';

export function OverviewPage() {
  const {
    state,
    activeMember,
    activeWallet,
    activeLearnerBookings,
    activeMentorBookings,
    activeRoadmap,
    setActiveNav,
    setSelectedOfferId,
    switchMember,
  } = useSkillSwap();

  const upcomingSessions = activeLearnerBookings
    .filter((b) => b.status === 'Booked')
    .sort((a, b) => a.startTime - b.startTime)
    .slice(0, 3);

  const completedTaughtCount = activeMentorBookings.filter(
    (b) => b.status === 'Completed'
  ).length;

  const roadmapTemplate =
    ROADMAP_TEMPLATES.find((r) => r.id === activeRoadmap.selectedGoalId) ??
    ROADMAP_TEMPLATES[0];
  const completedStepIds =
    activeRoadmap.completedStepsByGoal[roadmapTemplate.id] ?? [];
  const roadmapPercent = Math.round(
    (completedStepIds.length / roadmapTemplate.steps.length) * 100
  );

  // Recommend top-rated bookable offers not owned by the active member
  const recommendedOffers = state.offers
    .filter(
      (o) =>
        o.mentorId !== activeMember.id && !isOfferFullyBooked(o)
    )
    .sort((a, b) => b.averageRating - a.averageRating)
    .slice(0, 3);

  const handleOpenOffer = (offerId: string) => {
    setSelectedOfferId(offerId);
    setActiveNav('explore');
  };

  return (
    <div className="space-y-8">
      {/* Hero Split Banner */}
      <section className="rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <span className="text-xs font-medium text-violet-700 dark:text-violet-300">
                  SkillSwap · Learn. Teach. Grow. Prove.
                </span>
                <div className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 px-3 py-1.5 rounded-lg bg-[#FAF9FE] dark:bg-[#1F1D2C] border border-[#E8E5F3] dark:border-[#2F2C44] text-xs">
                  <span className="text-zinc-500 dark:text-zinc-400">
                    Founder:{' '}
                    <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {FOUNDER_PROFILE.name}
                    </strong>
                  </span>
                  <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    Roll No:{' '}
                    <strong className="font-mono-tabular font-bold text-violet-700 dark:text-violet-400">
                      {FOUNDER_PROFILE.rollNumber}
                    </strong>
                  </span>
                </div>
              </div>

              <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 text-balance leading-[1.15]">
                Welcome back, {activeMember.name}. Ready to swap time for new skills?
              </h1>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-3 max-w-2xl leading-relaxed">
                {activeMember.bio} Spend time credits to book peer workshops, or host your own sessions on Mentor Desk to earn credits.
              </p>
            </div>

            {/* Quick Member Switcher + Primary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveNav('explore')}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-lime-950 text-sm font-bold transition-colors whitespace-nowrap shrink-0"
              >
                <span>Start Learning</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveNav('explore')}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Compass className="w-4 h-4" />
                <span>Explore Skills</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveNav('mentor')}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#E8E5F3] dark:border-[#2D2A40] bg-[#FAF9FE] dark:bg-[#1E1C2A] hover:bg-violet-50 dark:hover:bg-[#262336] text-zinc-800 dark:text-zinc-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Open Mentor Desk</span>
              </button>

              <div className="sm:ml-auto flex items-center gap-2">
                <label htmlFor="hero-member-switch" className="text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                  Switch member:
                </label>
                <select
                  id="hero-member-switch"
                  value={activeMember.id}
                  onChange={(e) => switchMember(e.target.value)}
                  className="px-3 py-2 text-xs font-semibold rounded-lg border border-[#E8E5F3] dark:border-[#2D2A40] bg-white dark:bg-[#1E1C2A] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
                >
                  {state.members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full bg-zinc-100 dark:bg-zinc-900">
            <img
              src="/src/assets/images/hero_campus_collab_1797238632009.jpg"
              alt="Students collaborating on laptops in campus studio"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/30 to-transparent flex items-end p-5">
              <div className="flex items-center gap-3 text-white">
                <Avatar src={activeMember.avatar} name={activeMember.name} size="md" className="border-white/40" />
                <div>
                  <p className="font-display text-sm font-bold leading-tight">
                    {activeMember.name} · {activeMember.role}
                  </p>
                  <p className="text-xs text-zinc-200 mt-0.5">
                    {activeMember.department} · {activeMember.year}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Summary Row */}
      <section aria-label="Account summary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Credit Balance</span>
            <Wallet className="w-4 h-4 text-lime-600 dark:text-lime-400" />
          </div>
          <p className="font-display text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-2 font-mono-tabular">
            {activeWallet.balance}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 font-mono-tabular">
            +{activeWallet.totalEarned} earned · -{activeWallet.totalSpent} spent
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Upcoming Bookings</span>
            <CalendarCheck className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          </div>
          <p className="font-display text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-2 font-mono-tabular">
            {upcomingSessions.length} <span className="text-sm font-normal text-zinc-400">/ 3 max</span>
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {upcomingSessions.length > 0 ? 'Next session scheduled' : 'No active bookings yet'}
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Sessions Taught</span>
            <GraduationCap className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          </div>
          <p className="font-display text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-2 font-mono-tabular">
            {completedTaughtCount}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 font-mono-tabular">
            {state.offers.filter((o) => o.mentorId === activeMember.id).length} active skill offers
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Roadmap Progress</span>
            <BookOpen className="w-4 h-4 text-lime-600 dark:text-lime-400" />
          </div>
          <p className="font-display text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-2 font-mono-tabular">
            {roadmapPercent}%
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 truncate">
            {roadmapTemplate.title} ({completedStepIds.length}/{roadmapTemplate.steps.length} steps)
          </p>
        </div>
      </section>

      {/* How It Works */}
      <section aria-label="How SkillSwap works">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-zinc-900 dark:text-zinc-50">
              How It Works
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Three simple steps to trade time for real peer mentorship
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveNav('explore')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>Start Learning</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              step: '01',
              title: 'Discover Skills',
              description: 'Find skills offered by other students.',
              icon: Search,
              iconWrap:
                'bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300',
              stepColor: 'text-violet-700 dark:text-violet-400',
            },
            {
              step: '02',
              title: 'Exchange Credits',
              description: 'Book sessions using time credits instead of money.',
              icon: Coins,
              iconWrap:
                'bg-lime-100 dark:bg-lime-950/60 text-lime-800 dark:text-lime-300',
              stepColor: 'text-lime-700 dark:text-lime-400',
            },
            {
              step: '03',
              title: 'Learn & Grow',
              description: 'Complete sessions, teach others and build skills.',
              icon: TrendingUp,
              iconWrap:
                'bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300',
              stepColor: 'text-violet-700 dark:text-violet-400',
            },
          ].map((item, idx) => {
            const StepIcon = item.icon;
            return (
              <motion.article
                key={item.step}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.08 }}
                whileHover={{ y: -3 }}
                className="rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-5 flex flex-col justify-between gap-4 hover:border-violet-300 dark:hover:border-violet-700 transition-colors"
              >
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.iconWrap}`}
                  >
                    <StepIcon className="w-5 h-5" />
                  </div>
                  <span
                    className={`font-mono-tabular text-sm font-extrabold tracking-tight ${item.stepColor}`}
                  >
                    {item.step}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
                    {idx + 1}. {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Main Split: Upcoming Sessions & Learning Progress */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upcoming Sessions */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E8E5F3] dark:border-[#272538]">
            <div>
              <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
                Upcoming Learning Sessions
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Sessions you have reserved with campus mentors
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveNav('sessions')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline whitespace-nowrap shrink-0"
            >
              <span>Manage sessions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {upcomingSessions.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                No upcoming learning sessions booked
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
                Browse the Skill Marketplace to spend time credits and reserve a 1-on-1 session.
              </p>
              <button
                type="button"
                onClick={() => setActiveNav('explore')}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold transition-colors"
              >
                Browse Skill Offers
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E8E5F3] dark:divide-[#272538]">
              {upcomingSessions.map((session) => (
                <div
                  key={session.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar src={session.mentorAvatar} name={session.mentorName} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        {session.skillTitle}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 flex flex-wrap items-center gap-x-2">
                        <span className="font-mono-tabular">{session.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>Mentor: {session.mentorName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{session.duration} min</span>
                      </p>
                    </div>
                  </div>
                  <div className="sm:text-right shrink-0">
                    <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200 font-mono-tabular">
                      {formatDateTime(session.startTime)}
                    </p>
                    <p className="text-xs font-semibold text-violet-700 dark:text-violet-400 mt-0.5 font-mono-tabular">
                      {session.creditsSpent} credits
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Learning Roadmap Snapshot + Quick Actions */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-6 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E8E5F3] dark:border-[#272538]">
              <div>
                <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
                  Learning Roadmap
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Active Track: {roadmapTemplate.title}
                </p>
              </div>
              <span className="font-mono-tabular text-sm font-bold text-lime-700 dark:text-lime-400">
                {roadmapPercent}%
              </span>
            </div>

            {/* Animated Progress Bar */}
            <div className="mt-4">
              <div className="w-full h-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-600 to-lime-500 transition-all duration-500"
                  style={{ width: `${roadmapPercent}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mt-2 font-mono-tabular">
                <span>{completedStepIds.length} completed</span>
                <span>{roadmapTemplate.steps.length - completedStepIds.length} remaining</span>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              {roadmapTemplate.steps.slice(0, 3).map((step) => {
                const done = completedStepIds.includes(step.id);
                return (
                  <div
                    key={step.id}
                    className="flex items-center justify-between gap-3 text-xs py-1.5 border-b border-[#E8E5F3]/60 dark:border-[#272538]/60 last:border-b-0"
                  >
                    <span
                      className={`truncate ${
                        done
                          ? 'line-through text-zinc-400 dark:text-zinc-500'
                          : 'font-medium text-zinc-800 dark:text-zinc-200'
                      }`}
                    >
                      {step.order}. {step.title}
                    </span>
                    <span
                      className={`shrink-0 font-medium ${
                        done
                          ? 'text-lime-700 dark:text-lime-400'
                          : 'text-zinc-400 dark:text-zinc-500'
                      }`}
                    >
                      {done ? 'Done' : step.level}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setActiveNav('roadmap')}
              className="px-3.5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white text-xs font-semibold transition-colors text-center whitespace-nowrap"
            >
              Continue Roadmap
            </button>
            <button
              type="button"
              onClick={() => setActiveNav('wallet')}
              className="px-3.5 py-2.5 rounded-xl border border-[#E8E5F3] dark:border-[#2D2A40] hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-100 text-xs font-semibold transition-colors text-center whitespace-nowrap"
            >
              View Wallet Ledger
            </button>
          </div>
        </div>
      </section>

      {/* Recommended Skills */}
      <section>
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-zinc-900 dark:text-zinc-50">
              Recommended Peer Sessions
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Top-rated mentors with open booking slots in the next 7 days
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveNav('explore')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>View all {state.offers.length} offers</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {recommendedOffers.map((offer) => {
            const openSlots = getBookableSlots(offer).length;
            return (
              <div
                key={offer.id}
                className="rounded-xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-5 flex flex-col justify-between gap-4 hover:border-violet-300 dark:hover:border-violet-700 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span>{offer.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{offer.level}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{offer.duration}m</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50 mt-2 leading-snug">
                    {offer.title}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2 line-clamp-2 leading-relaxed">
                    {offer.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E8E5F3] dark:border-[#272538] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar src={offer.mentorAvatar} name={offer.mentorName} size="xs" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        {offer.mentorName}
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1 font-mono-tabular">
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                        <span>{offer.averageRating.toFixed(1)}</span>
                        <span>·</span>
                        <span>{openSlots} slots</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenOffer(offer.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span className="font-mono-tabular">{offer.creditCost} Cr</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Founder & Developer Profile Section */}
      <section
        aria-label="Founder and Developer Profile"
        className="rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-6 sm:p-7"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Left: Avatar, Name, Role & Bio */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 min-w-0">
            <Avatar
              src={FOUNDER_PROFILE.avatar}
              name={FOUNDER_PROFILE.name}
              size="lg"
              className="w-16 h-16 border-violet-200 dark:border-violet-800"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-violet-700 dark:text-violet-400">
                Founder &amp; Developer Profile
              </p>
              <h2 className="font-display text-xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-0.5">
                {FOUNDER_PROFILE.name}
              </h2>
              <p className="text-xs font-medium text-zinc-600 dark:text-zinc-300 mt-0.5">
                {FOUNDER_PROFILE.role}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 max-w-xl leading-relaxed">
                {FOUNDER_PROFILE.summary}
              </p>
            </div>
          </div>

          {/* Right: Roll Number, College Email & Mailto Icon Action */}
          <div className="pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#E8E5F3] dark:border-[#272538] lg:pl-7 flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-start xl:items-center justify-between gap-4 sm:gap-6 shrink-0">
            <div>
              <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 block">
                College Roll Number
              </span>
              <span className="font-mono-tabular text-base font-extrabold text-violet-700 dark:text-violet-400 mt-0.5 block">
                {FOUNDER_PROFILE.rollNumber}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="min-w-0">
                <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 block">
                  College Email ID
                </span>
                <a
                  href={`mailto:${FOUNDER_PROFILE.email}`}
                  className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:text-violet-700 dark:hover:text-violet-400 transition-colors mt-0.5 block break-all sm:break-normal"
                >
                  {FOUNDER_PROFILE.email}
                </a>
              </div>

              <a
                href={`mailto:${FOUNDER_PROFILE.email}`}
                aria-label={`Email ${FOUNDER_PROFILE.name}`}
                title={`Send email to ${FOUNDER_PROFILE.email}`}
                className="w-10 h-10 rounded-xl bg-lime-300 hover:bg-lime-400 dark:bg-lime-400 dark:hover:bg-lime-300 text-lime-950 flex items-center justify-center transition-colors shrink-0 shadow-xs"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
