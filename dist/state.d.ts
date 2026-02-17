export interface PlayerState {
    name: string;
    xp: number;
    streak: number;
    lastActiveDate: string;
    completedQuests: Record<string, {
        score: string;
        completedAt: string;
    }>;
    activeQuest: string | null;
    createdAt: string;
}
export declare function loadState(): PlayerState;
export declare function saveState(state: PlayerState): void;
export declare function getLevelInfo(xp: number): {
    level: number;
    title: string;
    emoji: string;
    next: number;
};
export declare function updateStreak(state: PlayerState): PlayerState;
