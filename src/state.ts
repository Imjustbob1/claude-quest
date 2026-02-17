// Game state persistence — stores progress in ~/.claude-quest/

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

export interface PlayerState {
  name: string;
  xp: number;
  streak: number;
  lastActiveDate: string;
  completedQuests: Record<string, { score: string; completedAt: string }>;
  activeQuest: string | null;
  createdAt: string;
}

const STATE_DIR = join(homedir(), '.claude-quest');
const STATE_FILE = join(STATE_DIR, 'progress.json');

const DEFAULT_STATE: PlayerState = {
  name: '',
  xp: 0,
  streak: 0,
  lastActiveDate: '',
  completedQuests: {},
  activeQuest: null,
  createdAt: new Date().toISOString(),
};

export function loadState(): PlayerState {
  try {
    if (existsSync(STATE_FILE)) {
      return JSON.parse(readFileSync(STATE_FILE, 'utf-8'));
    }
  } catch { /* fresh state */ }
  return { ...DEFAULT_STATE };
}

export function saveState(state: PlayerState): void {
  if (!existsSync(STATE_DIR)) mkdirSync(STATE_DIR, { recursive: true });
  writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

export function getLevelInfo(xp: number): { level: number; title: string; emoji: string; next: number } {
  const levels = [
    { t: 0, title: 'Novice', emoji: '🌱' },
    { t: 500, title: 'Apprentice', emoji: '⚡' },
    { t: 1500, title: 'Builder', emoji: '🔧' },
    { t: 3500, title: 'Engineer', emoji: '🏗' },
    { t: 6000, title: 'Architect', emoji: '🧠' },
    { t: 10000, title: 'Master', emoji: '👑' },
  ];
  let current = levels[0], next = levels[1];
  for (let i = levels.length - 1; i >= 0; i--) {
    if (xp >= levels[i].t) {
      current = levels[i];
      next = levels[i + 1] || { t: levels[i].t + 5000, title: 'Legend', emoji: '✨' };
      break;
    }
  }
  return { level: levels.indexOf(current) + 1, title: current.title, emoji: current.emoji, next: next.t };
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
