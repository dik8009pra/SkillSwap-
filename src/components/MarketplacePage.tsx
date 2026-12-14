import React, { useMemo, useState } from 'react';
import {
  Clock,
  FilterX,
  Lock,
  Search,
  Star,
  UserCheck,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { SKILL_CATEGORIES, SKILL_LEVELS } from '../data/seedData';
import { SkillCategory, SkillLevel } from '../types/skillswap';
import { getBookableSlots, isOfferFullyBooked } from '../utils/formatters';
import { Avatar } from './Avatar';
import { SkillBookingModal } from './SkillBookingModal';

type SortOption = 'rating-desc' | 'cost-asc' | 'cost-desc';

export function MarketplacePage() {
  const { state, activeMember, selectedOfferId, setSelectedOfferId } = useSkillSwap();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('All');
  const [selectedLevel, setSelectedLevel] = useState<'All' | SkillLevel>('All');
  const [sortBy, setSortBy] = useState<SortOption>('rating-desc');

  const now = Date.now();

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return state.offers
      .filter((offer) => {
        if (selectedCategory !== 'All' && offer.category !== selectedCategory) {
          return false;
        }
        if (selectedLevel !== 'All' && offer.level !== selectedLevel) {
          return false;
        }
        if (q) {
          const matchesTitle = offer.title.toLowerCase().includes(q);
          const matchesMentor = offer.mentorName.toLowerCase().includes(q);
          const matchesTags = offer.tags.some((t) => t.toLowerCase().includes(q));
          if (!matchesTitle && !matchesMentor && !matchesTags) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'cost-asc') {
          return a.creditCost - b.creditCost || b.averageRating - a.averageRating;
        }
        if (sortBy === 'cost-desc') {
          return b.creditCost - a.creditCost || b.averageRating - a.averageRating;
        }
        return b.averageRating - a.averageRating || a.creditCost - b.creditCost;
      });
  }, [state.offers, searchQuery, selectedCategory, selectedLevel, sortBy]);

  const selectedOffer = useMemo(
    () => state.offers.find((o) => o.id === selectedOfferId) ?? null,
    [state.offers, selectedOfferId]
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedLevel !== 'All';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
    setSortBy('rating-desc');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight">
            Skill Marketplace
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Browse peer-led workshops across campus. Filter by category, level, or credit cost.
          </p>
        </div>
        <p className="text-xs font-mono-tabular text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
          Showing {filteredOffers.length} of {state.offers.length} offers
        </p>
      </div>

      {/* Search, Filter & Sort Controls */}
      <div className="rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="marketplace-search" className="sr-only">
              Search skills or mentors
            </label>
            <input
              id="marketplace-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skill title or mentor name..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#E8E5F3] dark:border-[#272538] bg-[#FAF9FE] dark:bg-[#1E1C2A] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          {/* Level Filter */}
          <div className="md:col-span-3">
            <label htmlFor="level-filter" className="sr-only">
              Filter by skill level
            </label>
            <select
              id="level-filter"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value as 'All' | SkillLevel)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E8E5F3] dark:border-[#272538] bg-[#FAF9FE] dark:bg-[#1E1C2A] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
            >
              <option value="All">All Levels</option>
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Select */}
          <div className="md:col-span-4">
            <label htmlFor="marketplace-sort" className="sr-only">
              Sort offers
            </label>
            <select
              id="marketplace-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E8E5F3] dark:border-[#272538] bg-[#FAF9FE] dark:bg-[#1E1C2A] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
            >
              <option value="rating-desc">Sort: Highest Rating</option>
              <option value="cost-asc">Sort: Credit Cost (Low to High)</option>
              <option value="cost-desc">Sort: Credit Cost (High to Low)</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'All'
                ? 'bg-violet-700 text-white dark:bg-violet-600'
                : 'bg-[#FAF9FE] dark:bg-[#1E1C2A] text-zinc-600 dark:text-zinc-300 hover:bg-violet-50 dark:hover:bg-zinc-800'
            }`}
          >
            All Categories
          </button>
          {SKILL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-violet-700 text-white dark:bg-violet-600'
                  : 'bg-[#FAF9FE] dark:bg-[#1E1C2A] text-zinc-600 dark:text-zinc-300 hover:bg-violet-50 dark:hover:bg-zinc-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid or Empty State */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] py-14 px-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400 flex items-center justify-center mx-auto mb-4">
            <FilterX className="w-6 h-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-100">
            No matching skill offers found
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-md mx-auto">
            Try clearing one of your filters or searching for another topic or mentor name.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold transition-colors"
            >
              Reset Search &amp; Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredOffers.map((offer) => {
            const openSlotsCount = getBookableSlots(offer, now).length;
            const fullyBooked = isOfferFullyBooked(offer, now);
            const isOwn = offer.mentorId === activeMember.id;

            return (
              <article
                key={offer.id}
                className="rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-5 flex flex-col justify-between gap-4 hover:border-violet-300 dark:hover:border-violet-700 transition-colors"
              >
                <div>
                  {/* Unboxed Metadata + Status Row */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 min-w-0 truncate">
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">{offer.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{offer.level}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{offer.duration} min</span>
                    </div>

                    {fullyBooked ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-[11px] font-semibold whitespace-nowrap shrink-0">
                        <Lock className="w-3 h-3" />
                        <span>Fully Booked</span>
                      </span>
                    ) : isOwn ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-50 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-800/60 text-violet-700 dark:text-violet-300 text-[11px] font-semibold whitespace-nowrap shrink-0">
                        <UserCheck className="w-3 h-3" />
                        <span>Your Offer</span>
                      </span>
                    ) : null}
                  </div>

                  {/* Skill Title */}
                  <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50 mt-2.5 leading-snug">
                    {offer.title}
                  </h2>

                  {/* Short Description */}
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-2 line-clamp-2 leading-relaxed">
                    {offer.description}
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Mentor & Rating Row */}
                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E8E5F3] dark:border-[#272538]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar src={offer.mentorAvatar} name={offer.mentorName} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                          {offer.mentorName}
                        </p>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1 font-mono-tabular">
                          <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                          <span>{offer.averageRating.toFixed(1)}</span>
                          <span>({offer.ratingCount})</span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-mono-tabular text-sm font-extrabold text-violet-700 dark:text-violet-400">
                        {offer.creditCost} Credit{offer.creditCost > 1 ? 's' : ''}
                      </p>
                      <p
                        className={`text-[11px] font-mono-tabular ${
                          fullyBooked
                            ? 'text-red-600 dark:text-red-400 font-semibold'
                            : 'text-lime-700 dark:text-lime-400 font-medium'
                        }`}
                      >
                        {fullyBooked ? '0 slots left' : `${openSlotsCount} slot${openSlotsCount > 1 ? 's' : ''} open`}
                      </p>
                    </div>
                  </div>

                  {/* Action Button */}
                  <button
                    type="button"
                    disabled={fullyBooked}
                    onClick={() => setSelectedOfferId(offer.id)}
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                      fullyBooked
                        ? 'bg-zinc-100 dark:bg-zinc-800/70 text-zinc-500 dark:text-zinc-400 cursor-not-allowed border border-zinc-200 dark:border-zinc-700'
                        : 'bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {fullyBooked
                        ? 'Fully Booked'
                        : isOwn
                        ? 'Inspect Offer Details'
                        : 'View Slots & Book'}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <SkillBookingModal
        offer={selectedOffer}
        onClose={() => setSelectedOfferId(null)}
      />
    </div>
  );
}
