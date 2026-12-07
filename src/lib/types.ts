export type Wave = "A" | "B" | "C";

export type VocabItem = {
  id: string;
  phrase: string;
  glossZh: string;
  example: string;
};

export type DialogueTurn = {
  speaker: string;
  text: string;
  glossZh: string;
};

export type JourneyStep = {
  id: string;
  titleZh: string;
  /** When set, groups this step under a chapter in listen/shadow UI. */
  chapterZh?: string;
  turns: DialogueTurn[];
};

export type ListeningCheck = {
  id: string;
  promptZh: string;
  options: string[];
  answerIndex: number;
};

export type RoleplayConfig = {
  systemPrompt: string;
  successChecklist: string[];
  hintPhrases: string[];
};

export type ScenePack = {
  id: string;
  titleZh: string;
  wave: Wave;
  vocab: VocabItem[];
  steps: JourneyStep[];
  listeningChecks: ListeningCheck[];
  /** Deferred — not used in session plan for journey packs. */
  roleplay?: RoleplayConfig;
};

export type SceneGroupId = "life" | "work";

export type SceneMeta = {
  id: string;
  titleZh: string;
  wave: Wave;
  playable: boolean;
  groupId: SceneGroupId;
  groupTitleZh: string;
  categoryId: string;
  categoryTitleZh: string;
};

export type SceneCategoryMeta = {
  categoryId: string;
  categoryTitleZh: string;
  scenes: SceneMeta[];
};

export type WordBankSectionId =
  | "food"
  | "home"
  | "wear"
  | "health"
  | "transit"
  | "nature"
  | "study"
  | "city"
  | "play"
  | "basics";

export type WordBank = {
  id: string;
  titleZh: string;
  sectionId: WordBankSectionId;
  items: VocabItem[];
};

export type WordBankMeta = {
  id: string;
  titleZh: string;
  sectionId: WordBankSectionId;
  sectionTitleZh: string;
  itemCount: number;
};

export type SrsRating = "again" | "hard" | "good" | "easy";

export type SrsCard = {
  id: string;
  sceneId: string;
  phrase: string;
  glossZh: string;
  dueAt: number;
  intervalDays: number;
  ease: number;
  reps: number;
};

export type SceneProgress = {
  listeningPassL1: boolean;
  listeningPassL2: boolean;
  roleplayDone: boolean;
};

export type Progress = {
  version: 1;
  streakDays: number;
  lastStudyDate: string | null;
  scenes: Record<string, SceneProgress>;
  cards: Record<string, SrsCard>;
};

export type StageKind =
  | "srs"
  | "newVocab"
  | "listen"
  | "shadow"
  | "roleplay"
  | "summary";

export type SessionStage = {
  kind: StageKind;
  titleZh: string;
};
