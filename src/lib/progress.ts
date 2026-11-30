import type { Progress, SceneProgress, SrsCard } from "@/lib/types";

export const PROGRESS_KEY = "scene-english.progress.v1";

export function emptyProgress(): Progress {
  return {
    version: 1,
    streakDays: 0,
    lastStudyDate: null,
    scenes: {},
    cards: {},
  };
}

export function emptySceneProgress(): SceneProgress {
  return {
    listeningPassL1: false,
    listeningPassL2: false,
    roleplayDone: false,
  };
}

export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress();
  try {
    const data = JSON.parse(raw) as Progress;
    if (!data || data.version !== 1 || typeof data.cards !== "object") {
      return emptyProgress();
    }
    return {
      version: 1,
      streakDays: Number(data.streakDays) || 0,
      lastStudyDate: data.lastStudyDate ?? null,
      scenes: data.scenes ?? {},
      cards: data.cards ?? {},
    };
  } catch {
    return emptyProgress();
  }
}

export function loadProgress(): Progress {
  if (typeof window === "undefined") return emptyProgress();
  return parseProgress(window.localStorage.getItem(PROGRESS_KEY));
}

export function saveProgress(progress: Progress): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

export function getSceneProgress(
  progress: Progress,
  sceneId: string,
): SceneProgress {
  return progress.scenes[sceneId] ?? emptySceneProgress();
}

export function isRoleplayUnlocked(
  progress: Progress,
  sceneId: string,
): boolean {
  return getSceneProgress(progress, sceneId).listeningPassL1;
}

export function recordListeningPass(
  progress: Progress,
  sceneId: string,
  tier: 1 | 2 = 1,
): Progress {
  const scene = getSceneProgress(progress, sceneId);
  const nextScene: SceneProgress = {
    ...scene,
    listeningPassL1: tier >= 1 ? true : scene.listeningPassL1,
    listeningPassL2: tier >= 2 ? true : scene.listeningPassL2,
  };
  return {
    ...progress,
    scenes: { ...progress.scenes, [sceneId]: nextScene },
  };
}

export function recordRoleplayDone(
  progress: Progress,
  sceneId: string,
): Progress {
  const scene = getSceneProgress(progress, sceneId);
  return {
    ...progress,
    scenes: {
      ...progress.scenes,
      [sceneId]: { ...scene, roleplayDone: true },
    },
  };
}

export function upsertCards(
  progress: Progress,
  cards: SrsCard[],
): Progress {
  const next = { ...progress.cards };
  for (const card of cards) {
    next[card.id] = card;
  }
  return { ...progress, cards: next };
}

export function touchStreak(progress: Progress, today = todayKey()): Progress {
  if (progress.lastStudyDate === today) return progress;
  const yesterday = shiftDateKey(today, -1);
  const streakDays =
    progress.lastStudyDate === yesterday ? progress.streakDays + 1 : 1;
  return { ...progress, streakDays, lastStudyDate: today };
}

function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function shiftDateKey(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return todayKey(date);
}
