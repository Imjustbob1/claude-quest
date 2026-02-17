// Game state persistence — stores progress in ~/.claude-quest/

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

export interface Artifact {
  questId: string;
  type: string; // 'prompt-template' | 'claude-md' | 'tool-schema' | 'agent-design' | 'project-config'
  title: string;
  content: string;
  createdAt: string;
}

export interface JourneyGoal {
  description: string;
  analyzedAt: string;
  requiredSkills: string[];
  questChain: string[]; // ordered quest ids
}

export interface PlayerState {
  name: string;
  xp: number;
  streak: number;
  lastActiveDate: string;
  completedQuests: Record<string, { score: string; completedAt: string; attempts: number }>;
  activeQuest: string | null;
  createdAt: string;
  journey: JourneyGoal | null;
  toolbox: Artifact[];
  teachBackHistory: string[]; // concept ids passed
  reviewQueue: { questId: string; dueDate: string }[];
  rivalWins: number;
  rivalLosses: number;
}

const STATE_DIR = join(homedir(), '.claude-quest');
const STATE_FILE = join(STATE_DIR, 'progress.json');
const TOOLBOX_DIR = join(STATE_DIR, 'toolbox');

const DEFAULT_STATE: PlayerState = {
  name: '',
  xp: 0,
  streak: 0,
  lastActiveDate: '',
  completedQuests: {},
  activeQuest: null,
  createdAt: new Date().toISOString(),
  journey: null,
  toolbox: [],
  teachBackHistory: [],
  reviewQueue: [],
  rivalWins: 0,
  rivalLosses: 0,
};

export function loadState(): PlayerState {
  try {
    if (existsSync(STATE_FILE)) {
      const data = JSON.parse(readFileSync(STATE_FILE, 'utf-8'));
      return { ...DEFAULT_STATE, ...data };
    }
  } catch { /* fresh state */ }
  return { ...DEFAULT_STATE };
}

export function saveState(state: PlayerState): void {
  if (!existsSync(STATE_DIR)) mkdirSync(STATE_DIR, { recursive: true });
  writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

export function saveArtifact(artifact: Artifact): void {
  if (!existsSync(TOOLBOX_DIR)) mkdirSync(TOOLBOX_DIR, { recursive: true });
  const filename = `${artifact.questId}-${artifact.type}.md`;
  const content = `# ${artifact.title}\n_Created: ${artifact.createdAt}_\n_Quest: ${artifact.questId}_\n\n${artifact.content}`;
  writeFileSync(join(TOOLBOX_DIR, filename), content);
}

export function getToolboxPath(): string {
  return TOOLBOX_DIR;
}

export function getLevelInfo(xp: number): { level: number; title: string; emoji: string; next: number; color: string } {
  const levels = [
    { t: 0, title: 'Novice', emoji: '🌱', color: '#94a3b8' },
    { t: 300, title: 'Apprentice', emoji: '⚡', color: '#60a5fa' },
    { t: 800, title: 'Practitioner', emoji: '🔧', color: '#34d399' },
    { t: 1800, title: 'Engineer', emoji: '🏗️', color: '#c084fc' },
    { t: 3500, title: 'Architect', emoji: '🧠', color: '#f59e0b' },
    { t: 5500, title: 'Master', emoji: '👑', color: '#f87171' },
    { t: 8000, title: 'Legend', emoji: '✨', color: '#e879f9' },
  ];
  let current = levels[0], next = levels[1];
  for (let i = levels.length - 1; i >= 0; i--) {
    if (xp >= levels[i].t) {
      current = levels[i];
      next = levels[i + 1] || { t: levels[i].t + 3000, title: 'Mythic', emoji: '🌟', color: '#fbbf24' };
      break;
    }
  }
  return { level: levels.indexOf(current) + 1, title: current.title, emoji: current.emoji, next: next.t, color: current.color };
}

export function updateStreak(state: PlayerState): PlayerState {
  const today = new Date().toISOString().split('T')[0];
  if (state.lastActiveDate === today) return state;
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  return {
    ...state,
    streak: state.lastActiveDate === yesterday ? state.streak + 1 : 1,
    lastActiveDate: today,
  };
}

export function addToReviewQueue(state: PlayerState, questId: string): PlayerState {
  // Schedule review for 3 days from now
  const dueDate = new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0];
  return {
    ...state,
    reviewQueue: [...state.reviewQueue.filter(r => r.questId !== questId), { questId, dueDate }],
  };
}

export function getDueReviews(state: PlayerState): { questId: string; dueDate: string }[] {
  const today = new Date().toISOString().split('T')[0];
  return state.reviewQueue.filter(r => r.dueDate <= today);
}
