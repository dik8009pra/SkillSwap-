import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Star,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { ROADMAP_TEMPLATES } from '../data/seedData';
import {
  findMatchingOffersForStep,
  getBookableSlots,
} from '../utils/formatters';
import { Avatar } from './Avatar';

export function RoadmapPage() {
  const {
    state,
    activeMember,
    activeRoadmap,
    selectRoadmapGoal,
    toggleRoadmapStep,
    setSelectedOfferId,
    setActiveNav,
    pushToast,
  } = useSkillSwap();

  const currentTemplate =
    ROADMAP_TEMPLATES.find((t) => t.id === activeRoadmap.selectedGoalId) ??
    ROADMAP_TEMPLATES[0];

  const completedIds =
    activeRoadmap.completedStepsByGoal[currentTemplate.id] ?? [];

  const totalSteps = currentTemplate.steps.length;
  const completedCount = completedIds.length;
  const remainingCount = totalSteps - completedCount;
  const percent = Math.round((completedCount / totalSteps) * 100);

  const learningStage =
    percent === 100
      ? 'Track Mastered'
      : percent >= 66
      ? 'Capstone & Portfolio'
      : percent >= 33
      ? 'Core Builder'
      : 'Foundation Stage';

  const handleToggleStep = (stepId: string, stepTitle: string, wasDone: boolean) => {
    toggleRoadmapStep(currentTemplate.id, stepId);
    pushToast({
      type: 'info',
      title: wasDone ? 'Step reopened' : 'Roadmap milestone completed',
      message: wasDone
        ? `"${stepTitle}" marked as remaining in your personal roadmap.`
        : `"${stepTitle}" checked off! Session bookings and credits remain separate.`,
    });
  };

  const handleBookFromRoadmap = (offerId: string) => {
    setSelectedOfferId(offerId);
    setActiveNav('explore');
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight">
          My Learning Roadmap
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
          Choose a skill track for <strong className="text-zinc-900 dark:text-zinc-200">{activeMember.name}</strong>, check off topics at your own pace, and book matching peer mentors directly.
        </p>
      </div>

      {/* Step 1: Select Learning Goal */}
      <section className="rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              1. Select Your Learning Goal
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Each track saves independently per student in LocalStorage
            </p>
          </div>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono-tabular">
            {ROADMAP_TEMPLATES.length} structured tracks
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ROADMAP_TEMPLATES.map((template) => {
            const isSelected = template.id === currentTemplate.id;
            const trackDone =
              (activeRoadmap.completedStepsByGoal[template.id] ?? []).length;
            return (
              <button
                key={template.id}
                type="button"
                onClick={() => selectRoadmapGoal(template.id)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'border-violet-700 dark:border-violet-500 bg-violet-50/70 dark:bg-violet-950/35 ring-1 ring-violet-700 dark:ring-violet-500'
                    : 'border-[#E8E5F3] dark:border-[#272538] bg-[#FAF9FE] dark:bg-[#1B1927] hover:border-violet-300 dark:hover:border-violet-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {template.title}
                  </span>
                  <span className="font-mono-tabular text-xs font-semibold text-violet-700 dark:text-violet-400">
                    {trackDone}/{template.steps.length}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">
                  {template.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Progress Summary Banner */}
      <section className="rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <BookOpen className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              <span>{currentTemplate.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">~{currentTemplate.estimatedWeeks} weeks</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-lime-700 dark:text-lime-400">
                {learningStage}
              </span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-1">
              {currentTemplate.title} Roadmap
            </h2>
          </div>

          <div className="flex items-center gap-6 font-mono-tabular">
            <div>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">
                Completed
              </span>
              <span className="text-lg font-extrabold text-lime-700 dark:text-lime-400">
                {completedCount}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">
                Remaining
              </span>
              <span className="text-lg font-extrabold text-zinc-900 dark:text-zinc-100">
                {remainingCount}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">
                Progress
              </span>
              <span className="text-lg font-extrabold text-violet-700 dark:text-violet-400">
                {percent}%
              </span>
            </div>
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="mt-5">
          <div className="w-full h-3 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-lime-500 transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Structured Roadmap Steps + Live Mentor Matches */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
            2. Milestone Path &amp; Recommended Mentors
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Independent from session credit payouts
          </p>
        </div>

        <div className="space-y-4">
          {currentTemplate.steps.map((step) => {
            const isDone = completedIds.includes(step.id);
            const matchingOffers = findMatchingOffersForStep(step, state.offers);

            return (
              <article
                key={step.id}
                className={`rounded-2xl border p-5 sm:p-6 transition-colors ${
                  isDone
                    ? 'bg-lime-50/40 dark:bg-lime-950/15 border-lime-300 dark:border-lime-800/60'
                    : 'bg-white dark:bg-[#161521] border-[#E8E5F3] dark:border-[#272538]'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    <button
                      type="button"
                      onClick={() => handleToggleStep(step.id, step.title, isDone)}
                      aria-label={
                        isDone
                          ? `Mark "${step.title}" incomplete`
                          : `Mark "${step.title}" completed`
                      }
                      className="mt-0.5 shrink-0 focus:outline-none"
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-6 h-6 text-lime-700 dark:text-lime-400" />
                      ) : (
                        <Circle className="w-6 h-6 text-zinc-300 dark:text-zinc-600 hover:text-violet-600 dark:hover:text-violet-400 transition-colors" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="font-mono-tabular font-semibold text-violet-700 dark:text-violet-400">
                          Step 0{step.order}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{step.level}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold ${
                            isDone
                              ? 'text-lime-700 dark:text-lime-400'
                              : 'text-zinc-500 dark:text-zinc-400'
                          }`}
                        >
                          {isDone ? 'Completed' : 'In Progress'}
                        </span>
                      </div>

                      <h3
                        className={`font-display text-lg font-bold mt-1 ${
                          isDone
                            ? 'text-zinc-700 dark:text-zinc-300 line-through'
                            : 'text-zinc-900 dark:text-zinc-50'
                        }`}
                      >
                        {step.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleStep(step.id, step.title, isDone)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start ${
                      isDone
                        ? 'bg-lime-200/80 dark:bg-lime-900/50 text-lime-950 dark:text-lime-200 hover:bg-lime-300/80'
                        : 'border border-[#E8E5F3] dark:border-[#2D2A40] text-zinc-700 dark:text-zinc-200 hover:bg-violet-50 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {isDone ? 'Completed' : 'Mark Completed'}
                  </button>
                </div>

                {/* Recommended Mentors from Marketplace */}
                <div className="mt-5 pt-4 border-t border-[#E8E5F3] dark:border-[#272538]">
                  <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-3">
                    Recommended Mentors &amp; Available Sessions
                  </p>

                  {matchingOffers.length === 0 ? (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      No direct mentor sessions listed yet for this step.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#E8E5F3] dark:divide-[#272538]">
                      {matchingOffers.map((offer) => {
                        const openCount = getBookableSlots(offer).length;
                        return (
                          <div
                            key={offer.id}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Avatar
                                src={offer.mentorAvatar}
                                name={offer.mentorName}
                                size="xs"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                                  {offer.title}
                                </p>
                                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1 font-mono-tabular truncate">
                                  <span>{offer.mentorName}</span>
                                  <span>·</span>
                                  <Star className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />
                                  <span>{offer.averageRating.toFixed(1)}</span>
                                  <span>·</span>
                                  <span>{openCount} open</span>
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleBookFromRoadmap(offer.id)}
                              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white text-[11px] font-semibold whitespace-nowrap shrink-0 self-start sm:self-auto"
                            >
                              <Clock className="w-3 h-3" />
                              <span className="font-mono-tabular">{offer.creditCost} Cr</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
