export type QuestType = 'learn' | 'lab' | 'challenge' | 'boss' | 'breakpoint';
export type Tier = 'basics' | 'prompting' | 'projects' | 'context' | 'code' | 'tools' | 'agents';
export interface Quest {
    id: string;
    title: string;
    tier: Tier;
    type: QuestType;
    xp: number;
    prereqs: string[];
    briefing: string;
    task: string;
    hints: string[];
    gradingCriteria: string;
    reviewPrompt?: string;
    resource?: {
        title: string;
        url: string;
    };
}
export interface RivalSolution {
    solution: string;
    reasoning: string;
}
export declare const TIERS: Record<Tier, {
    title: string;
    emoji: string;
    order: number;
}>;
export declare const quests: Quest[];
export declare const RIVALS: Record<string, RivalSolution>;
export declare function getQuestById(id: string): Quest | undefined;
export declare function getQuestsByTier(tier: Tier): Quest[];
export declare function getAvailableQuests(completed: string[]): Quest[];
