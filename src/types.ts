export type Block =
  | { type: 'html'; html: string }
  | { type: 'think' | 'trap'; label: string; html: string }
  | { type: 'flow'; code: string }
  | { type: 'figures'; items: Figure[] };

/** A slide image taken from the course PDFs. */
export interface Figure {
  src: string;
  w: number;
  h: number;
  caption: string;
  source: string;
}

export interface Section {
  id: string;
  meta: string;
  title: string;
  blocks: Block[];
}

export interface Chapter {
  id: string;
  name: string;
  h: number;
}

/** [chapterId, question, answer] */
export type Card = [string, string, string];
/** [chapterId, question, options, answerIndex, why] */
export type Question = [string, string, string[], number, string];

export interface Content {
  title: string;
  eyebrow: string;
  lead: string;
  toc: { id: string; label: string }[];
  sections: Section[];
  CH: Chapter[];
  VIBE: Record<string, string>;
  FC: Card[];
  QZ: Question[];
  WINS: string[];
  LS: string[];
  QG: string[];
  QA: string[];
  HYPE: string[];
  PYQ?: Pyq;
}

/** a stage index, "loop" (many stages lit at once) or "done" (all passed) */
export type StageRef = number | 'loop' | 'done';

export interface SiteConfig {
  key: string;
  railTitle: string;
  stages: [string, string][];
  loopRange?: [number, number];
  stageOf: (sectionId: string, h3: string | null) => StageRef | null;
  background: 'particles' | 'threads';
  colors: {
    bg: string;
    surface: string;
    fg: string;
    muted: string;
    line: string;
    accent: string;
    accentSoft: string;
    key: string;
    keySoft: string;
    warn: string;
    warnSoft: string;
    onAccent: string;
  };
  fonts: { display: string; body: string; mono: string };
  marquee: [string, string];
  heroStats: { label: string; value: number; suffix?: string }[];
}

/** Past paper: each part is [question, marks, answer html]. */
export interface Pyq {
  paper: string;
  qs: { no: string; marks: string; parts: [string, string, string][] }[];
}
