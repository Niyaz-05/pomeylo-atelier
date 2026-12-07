/**
 * What a lesson is made of. A lesson's `content.ts` holds only data (so it can be checked by tests);
 * its `lesson.tsx` joins that data to the screens.
 */
import type { ComponentType } from 'react';
import type { TissueLook } from './three/tissue';

export type Icon = 'parts' | 'layers' | 'works' | 'microscope' | 'compare' | 'quiz' | 'differ';

export interface PageInfo {
  /** Also the address: #id */
  id: string;
  label: string;
  /** The name on a narrow phone, where six full names do not fit. */
  short?: string;
  icon: Icon;
  title: string;
  goal: string;
}

export interface Credit { id: string; what: string; by: string; licence: string; url: string }

/** A named part. `at` is its place on a photograph, in the picture's own pixels. */
export interface Label { id: string; name: string; text: string; at: [number, number]; beyond?: boolean }

export interface Slide {
  id: string; title: string; mag: string; image: string; size: [number, number];
  /** Said under the picture: what it is a picture of. */
  note: string;
  about: string; labels: Label[]; beyond?: boolean;
  /** A real length on the picture: how many of its pixels it covers. Never guessed. */
  scale?: { px: number; text: string };
}

export interface Mark { name: string; at: [number, number]; beyond?: boolean }
export interface Side {
  name: string; image: string; size: [number, number];
  /** Only this band of the picture (top and bottom, in picture pixels) is shown. */
  crop?: [number, number];
  marks?: Mark[];
  /** Real length of the object, in mm. When both sides have it they are drawn to one scale. */
  mm?: number;
  /** A square part of a picture, shown larger in a circle. */
  close?: { name: string; image: string; size: [number, number]; at: [number, number, number] };
}
export interface CompareView {
  id: string; title: string;
  /** Column headings of the table, e.g. ['Dicot', 'Monocot']. */
  heads: [string, string];
  left: Side; right: Side; note: string;
  rows: { what: string; a: string; b: string; beyond?: boolean }[];
}

export interface Question {
  q: string; image: string; size: [number, number]; view?: [number, number, number, number]; mark?: [number, number];
  /** Said under the picture. */
  note: string;
  options: string[]; answer: number; why: string;
  /** The page to go back to if the answer was wrong. */
  page: string;
}

/** One "differentiate between" question, answered side by side. */
export interface Difference {
  id: string;
  /** The question as it is asked. */
  ask: string;
  heads: [string, string];
  /** One line that gives the heart of each side. */
  idea: [string, string];
  /** Pictures of the two, only where they show the difference. */
  sides?: [Side, Side];
  points: { what: string; a: string; b: string; beyond?: boolean }[];
  remember: string;
  /** Board papers it was seen in. Left out for practice questions; never guessed. */
  asked?: { year: number; paper: string; marks?: number }[];
  /** The textbook chapter the points come from (for checking; not shown). */
  source: string;
}

/** One part of a 3D organ model. */
export interface ModelPart {
  id: string; name: string; text: string; beyond?: boolean;
  /** Node names in the model file; a trailing * matches every name that starts so. */
  nodes: string[];
  look: TissueLook;
  /** The same thing on a real photograph, shown in a circle when the part is chosen. */
  real?: { image: string; size: [number, number]; at: [number, number]; from: string; span: number };
}
export interface ModelView {
  id: string; label: string;
  /** Parts drawn see-through, so that what is behind them shows. Their numbers are left off. */
  ghost?: string[];
  hide?: string[];
  /** The names offered under this view; without it, every part that is not hidden. */
  list?: string[];
  /** Direction the model is first seen from. */
  from?: [number, number, number];
  /** Said under the model. */
  note: string;
}
export interface ModelData { url: string; parts: ModelPart[]; views: ModelView[]; /** Nodes not named by any part. */ rest: 'hide' | 'ghost' }

export interface LessonContent {
  /** e.g. "The Leaf" */
  name: string;
  pages: PageInfo[];
  credits: Credit[];
  slides?: Slide[];
  compare?: CompareView[];
  quiz: Question[];
  /** Gives the lesson a page after the quiz. */
  differences?: Difference[];
  models?: Record<string, ModelData>;
}

export interface ScreenProps { page: string; webgl: boolean }
export interface Lesson extends LessonContent { screens: Record<string, ComponentType<ScreenProps>> }
