import type { SrsCard, SrsRating } from "@/lib/types";

const INTERVALS: Record<SrsRating, (card: SrsCard) => number> = {
  again: () => 0.01, // ~15 minutes
  hard: (card) => Math.max(0.5, card.intervalDays * 0.6),
  good: (card) => (card.reps === 0 ? 1 : card.intervalDays * card.ease),
  easy: (card) => (card.reps === 0 ? 3 : card.intervalDays * card.ease * 1.3),
};

export function createCard(input: {
  id: string;
  sceneId: string;
  phrase: string;
  glossZh: string;
  now?: number;
}): SrsCard {
  const now = input.now ?? Date.now();
  return {
    id: input.id,
    sceneId: input.sceneId,
    phrase: input.phrase,
    glossZh: input.glossZh,
    dueAt: now,
    intervalDays: 0,
    ease: 2.3,
    reps: 0,
  };
}

export function reviewCard(
  card: SrsCard,
  rating: SrsRating,
  now = Date.now(),
): SrsCard {
  const intervalDays = INTERVALS[rating](card);
  let ease = card.ease;
  if (rating === "again") ease = Math.max(1.3, ease - 0.2);
  if (rating === "hard") ease = Math.max(1.3, ease - 0.05);
  if (rating === "easy") ease = ease + 0.15;

  return {
    ...card,
    intervalDays,
    ease,
    reps: rating === "again" ? card.reps : card.reps + 1,
    dueAt: now + intervalDays * 24 * 60 * 60 * 1000,
  };
}

export function getDueCards(
  cards: Record<string, SrsCard>,
  now = Date.now(),
  options?: { sceneId?: string },
): SrsCard[] {
  return Object.values(cards)
    .filter((card) => card.dueAt <= now)
    .filter((card) => !options?.sceneId || card.sceneId === options.sceneId)
    .sort((a, b) => a.dueAt - b.dueAt);
}
