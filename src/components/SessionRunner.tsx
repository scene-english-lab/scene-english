"use client";

import { useMemo, useState } from "react";
import { ListenStage } from "@/components/stages/ListenStage";
import { NewVocabStage } from "@/components/stages/NewVocabStage";
import { RoleplayStage } from "@/components/stages/RoleplayStage";
import { ShadowStage } from "@/components/stages/ShadowStage";
import { SummaryStage } from "@/components/stages/SummaryStage";
import { VocabReviewStage } from "@/components/stages/VocabReviewStage";
import {
  isRoleplayUnlocked,
  loadProgress,
  recordListeningPass,
  recordRoleplayDone,
  saveProgress,
  touchStreak,
  upsertCards,
} from "@/lib/progress";
import { createCard, getDueCards, reviewCard } from "@/lib/srs";
import { buildSessionPlan } from "@/lib/session";
import type { Progress, ScenePack, SrsCard, SrsRating } from "@/lib/types";

type Props = {
  scene: ScenePack;
};

export function SessionRunner({ scene }: Props) {
  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const plan = useMemo(
    () => buildSessionPlan(scene, progress),
    // plan locked at mount intent: rebuild when due set changes via stage index only
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scene.id],
  );
  const [stageIndex, setStageIndex] = useState(0);
  const [dueCards, setDueCards] = useState<SrsCard[]>(() =>
    getDueCards(loadProgress().cards),
  );
  const [dueIndex, setDueIndex] = useState(0);
  const [addedCount, setAddedCount] = useState(0);
  const [listeningPassed, setListeningPassed] = useState(
    () => loadProgress().scenes[scene.id]?.listeningPassL1 ?? false,
  );
  const [roleplayDone, setRoleplayDone] = useState(false);

  const stage = plan[stageIndex];

  function persist(next: Progress) {
    saveProgress(next);
    setProgress(next);
  }

  function goNext() {
    setStageIndex((i) => Math.min(i + 1, plan.length - 1));
  }

  function ensureVocabCards(base: Progress): { progress: Progress; added: number } {
    let added = 0;
    const cards: SrsCard[] = [];
    for (const item of scene.vocab) {
      if (!base.cards[item.id]) {
        cards.push(
          createCard({
            id: item.id,
            sceneId: scene.id,
            phrase: item.phrase,
            glossZh: item.glossZh,
          }),
        );
        added += 1;
      }
    }
    return { progress: upsertCards(base, cards), added };
  }

  function onRate(rating: SrsRating) {
    const card = dueCards[dueIndex];
    if (!card) return;
    const updated = reviewCard(card, rating);
    const next = upsertCards(progress, [updated]);
    persist(next);
    const remaining = [...dueCards];
    remaining[dueIndex] = updated;
    if (dueIndex >= dueCards.length - 1) {
      setDueCards(remaining);
      goNext();
    } else {
      setDueCards(remaining);
      setDueIndex((i) => i + 1);
    }
  }

  function onNewVocabDone() {
    const { progress: withCards, added } = ensureVocabCards(progress);
    const withStreak = touchStreak(withCards);
    persist(withStreak);
    setAddedCount((n) => n + added);
    goNext();
  }

  function onListenPass() {
    const next = recordListeningPass(progress, scene.id, 1);
    persist(next);
    setListeningPassed(true);
    goNext();
  }

  function onRoleplayDone() {
    const next = recordRoleplayDone(progress, scene.id);
    persist(next);
    setRoleplayDone(true);
    goNext();
  }

  if (!stage) {
    return <p>会话已结束。</p>;
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--muted)]">今日场景</p>
          <h1 className="font-display text-3xl tracking-tight">{scene.titleZh}</h1>
        </div>
        <div className="text-right text-sm text-[var(--muted)]">
          步骤 {stageIndex + 1}/{plan.length}
          <div className="font-medium text-[var(--ink)]">{stage.titleZh}</div>
        </div>
      </div>

      <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-[var(--line)]">
        <div
          className="h-full bg-[var(--accent)] transition-all"
          style={{ width: `${((stageIndex + 1) / plan.length) * 100}%` }}
        />
      </div>

      {stage.kind === "srs" && (
        <VocabReviewStage
          cards={dueCards}
          index={dueIndex}
          onRate={onRate}
          onSkipAll={goNext}
        />
      )}
      {stage.kind === "newVocab" && (
        <NewVocabStage items={scene.vocab} onDone={onNewVocabDone} />
      )}
      {stage.kind === "listen" && (
        <ListenStage
          scene={scene}
          onPass={onListenPass}
          onContinueWithoutPass={goNext}
        />
      )}
      {stage.kind === "shadow" && (
        <ShadowStage dialogue={scene.dialogue} onDone={goNext} />
      )}
      {stage.kind === "roleplay" && (
        <RoleplayStage
          scene={scene}
          unlocked={isRoleplayUnlocked(progress, scene.id) || listeningPassed}
          onDone={onRoleplayDone}
          onSkip={goNext}
        />
      )}
      {stage.kind === "summary" && (
        <SummaryStage
          scene={scene}
          addedCount={addedCount}
          listeningPassed={listeningPassed}
          roleplayDone={roleplayDone}
        />
      )}
    </div>
  );
}
