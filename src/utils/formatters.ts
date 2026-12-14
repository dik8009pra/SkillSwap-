import { RoadmapStep, SkillOffer, TimeSlot } from '../types/skillswap';

export function formatDateTime(ms: number): string {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ms));
}

export function formatDateOnly(ms: number): string {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(ms));
}

export function formatTimeOnly(ms: number): string {
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ms));
}

export function formatRelativeTime(ms: number, now = Date.now()): string {
  const diffMin = Math.round((ms - now) / 60000);
  if (Math.abs(diffMin) < 1) return 'Just now';
  if (diffMin > 0) {
    if (diffMin < 60) return `In ${diffMin}m`;
    const hrs = Math.round(diffMin / 60);
    if (hrs < 24) return `In ${hrs}h`;
    const days = Math.round(hrs / 24);
    return `In ${days}d`;
  } else {
    const absMin = Math.abs(diffMin);
    if (absMin < 60) return `${absMin}m ago`;
    const hrs = Math.round(absMin / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.round(hrs / 24);
    return `${days}d ago`;
  }
}

export function getBookableSlots(offer: SkillOffer, now = Date.now()): TimeSlot[] {
  return offer.slots
    .filter((slot) => !slot.isBooked && slot.startTime > now)
    .sort((a, b) => a.startTime - b.startTime);
}

export function getAllUpcomingOrBookedSlots(offer: SkillOffer, now = Date.now()): TimeSlot[] {
  return offer.slots
    .filter((slot) => slot.startTime > now || slot.isBooked)
    .sort((a, b) => a.startTime - b.startTime);
}

export function isOfferFullyBooked(offer: SkillOffer, now = Date.now()): boolean {
  return getBookableSlots(offer, now).length === 0;
}

export function findMatchingOffersForStep(step: RoadmapStep, offers: SkillOffer[]): SkillOffer[] {
  const scored = offers.map((offer) => {
    let score = 0;
    if (step.matchCategories.includes(offer.category)) score += 2;
    const haystack = `${offer.title} ${offer.description} ${offer.tags.join(' ')}`.toLowerCase();
    for (const kw of step.matchKeywords) {
      if (haystack.includes(kw.toLowerCase())) {
        score += 3;
      }
    }
    return { offer, score };
  });

  const filtered = scored
    .filter((item) => item.score >= 3)
    .sort((a, b) => b.score - a.score || b.offer.averageRating - a.offer.averageRating)
    .map((item) => item.offer);

  if (filtered.length > 0) return filtered.slice(0, 3);

  return offers
    .filter((offer) => step.matchCategories.includes(offer.category))
    .slice(0, 2);
}
