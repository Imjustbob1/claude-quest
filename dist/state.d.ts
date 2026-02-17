export interface Artifact {
    questId: string;
    type: string;
    title: string;
    content: string;
    createdAt: string;
}
export interface JourneyGoal {
    description: string;
    analyzedAt: string;
    requiredSkills: string[];
    questChain: string[];
}
export interface PlayerState {
    name: string;
    xp: number;
    streak: number;
    lastActiveDate: string;
    completedQuests: Record<string, {
        score: string;
        completedAt: string;
        attempts: number;
    }>;
    activeQuest: string | null;
    createdAt: string;
    journey: JourneyGoal | null;
    toolbox: Artifact[];
    teachBackHistory: string[];
    reviewQueue: {
        questId: string;
        dueDate: string;
    }[];
    rivalWins: number;
    rivalLosses: number;
}
export declare function loadState(): PlayerState;
export declare function saveState(state: PlayerState): void;
export declare function saveArtifact(artifact: Artifact): void;
export declare function getToolboxPath(): string;
export declare function getLevelInfo(xp: number): {
    level: number;
    title: string;
    emoji: string;
    next: number;
    color: string;
};
export declare function updateStreak(state: PlayerState): PlayerState;
export declare function addToReviewQueue(state: PlayerState, questId: string): PlayerState;
export declare function getDueReviews(state: PlayerState): {
    questId: string;
    dueDate: string;
}[];
