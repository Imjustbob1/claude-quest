#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod/v4';
import { quests, getQuestById, getAvailableQuests, TIERS } from './quests.js';
import { loadState, saveState, getLevelInfo, updateStreak } from './state.js';
const server = new McpServer({
    name: 'claude-quest',
    version: '0.1.0',
});
// ============ TOOLS ============
server.tool('quest_status', 'Show the player\'s current progress: level, XP, streak, completed quests, and available quests. Call this at the start of any Claude Quest session.', {}, async () => {
    let state = loadState();
    state = updateStreak(state);
    saveState(state);
    const level = getLevelInfo(state.xp);
    const completed = Object.keys(state.completedQuests);
    const available = getAvailableQuests(completed);
    const totalQuests = quests.length;
    // Build tier progress
    const tierProgress = Object.entries(TIERS)
        .sort(([, a], [, b]) => a.order - b.order)
        .map(([id, tier]) => {
        const tierQuests = quests.filter(q => q.tier === id);
        const done = tierQuests.filter(q => completed.includes(q.id)).length;
        const status = done === tierQuests.length ? '✅' : done > 0 ? '🔶' : tierQuests.some(q => q.prereqs.every(p => completed.includes(p))) ? '🔓' : '🔒';
        return `${status} ${tier.emoji} **${tier.title}** — ${done}/${tierQuests.length}`;
    })
        .join('\n');
    const activeInfo = state.activeQuest
        ? `\n\n🎯 **Active Quest:** ${getQuestById(state.activeQuest)?.title || state.activeQuest}\nUse \`submit_quest\` when you're ready to submit your work.`
        : '';
    const availableList = available.length > 0
        ? '\n\n**Available Quests:**\n' + available.map(q => {
            const typeEmoji = { learn: '📖', lab: '🧪', challenge: '⚔️', boss: '🏆' }[q.type];
            return `- ${typeEmoji} **${q.title}** (+${q.xp} XP) — ${q.tier}`;
        }).join('\n')
        : '\n\n🎉 All available quests completed! Complete prerequisites to unlock more.';
    return {
        content: [{
                type: 'text',
                text: `# ⚔️ Claude Quest — ${state.name || 'Adventurer'}

${level.emoji} **Level ${level.level}: ${level.title}**
⚡ ${state.xp} XP — next level at ${level.next} XP
🔥 ${state.streak}-day streak
📊 ${completed.length}/${totalQuests} quests completed

## Skill Tree
${tierProgress}${activeInfo}${availableList}

---
*Use \`start_quest\` to begin a quest, \`submit_quest\` to submit work, or \`quest_hint\` for help.*`,
            }],
    };
});
server.tool('start_quest', 'Start a specific quest. Shows the briefing, task description, and grading criteria.', { quest_id: z.string().describe('The quest ID to start (e.g., "basics-1", "prompt-1")') }, async ({ quest_id }) => {
    const quest = getQuestById(quest_id);
    if (!quest) {
        return { content: [{ type: 'text', text: `❌ Quest "${quest_id}" not found. Use \`quest_status\` to see available quests.` }] };
    }
    let state = loadState();
    const completed = Object.keys(state.completedQuests);
    // Check prereqs
    const missingPrereqs = quest.prereqs.filter(p => !completed.includes(p));
    if (missingPrereqs.length > 0) {
        const names = missingPrereqs.map(p => getQuestById(p)?.title || p).join(', ');
        return { content: [{ type: 'text', text: `🔒 Quest locked! Complete first: ${names}` }] };
    }
    // Set active quest
    state.activeQuest = quest_id;
    if (!state.name)
        state.name = 'Adventurer';
    saveState(state);
    const typeLabel = { learn: '📖 Learn Quest', lab: '🧪 Lab Quest', challenge: '⚔️ Challenge Quest', boss: '🏆 Boss Quest' }[quest.type];
    const resource = quest.resource ? `\n\n📚 **Resource:** [${quest.resource.title}](${quest.resource.url})` : '';
    return {
        content: [{
                type: 'text',
                text: `# ${typeLabel}: ${quest.title}
**+${quest.xp} XP** | ${TIERS[quest.tier].emoji} ${TIERS[quest.tier].title}

---

${quest.briefing}

---

## 📋 Your Task

${quest.task}${resource}

---
*When you're ready, submit your work and I'll grade it. Use \`quest_hint\` if you're stuck.*`,
            }],
    };
});
server.tool('submit_quest', 'Submit work for the active quest. Claude will evaluate the submission against the quest\'s grading criteria and award XP if passed.', { submission: z.string().describe('The user\'s work/answer for the active quest') }, async ({ submission }) => {
    let state = loadState();
    if (!state.activeQuest) {
        return { content: [{ type: 'text', text: '❌ No active quest. Use `start_quest` to begin one.' }] };
    }
    const quest = getQuestById(state.activeQuest);
    if (!quest) {
        return { content: [{ type: 'text', text: '❌ Active quest not found. Use `quest_status` to reset.' }] };
    }
    // Return grading instructions for Claude to evaluate
    return {
        content: [{
                type: 'text',
                text: `## 📝 Grading: ${quest.title}

**Quest Type:** ${{ learn: '📖 Learn', lab: '🧪 Lab', challenge: '⚔️ Challenge', boss: '🏆 Boss' }[quest.type]}
**XP Reward:** ${quest.xp}

### Student's Submission:
${submission}

### Grading Criteria:
${quest.gradingCriteria}

---

**IMPORTANT: After evaluating, you MUST call \`record_result\` with quest_id="${quest.id}" and passed=true or passed=false, plus your feedback. This records the grade and awards XP.**`,
            }],
    };
});
server.tool('record_result', 'Record the grading result for a quest. Called by Claude after evaluating a submission. Awards XP on pass.', {
    quest_id: z.string().describe('The quest ID being graded'),
    passed: z.boolean().describe('Whether the student passed'),
    feedback: z.string().describe('Detailed feedback for the student'),
}, async ({ quest_id, passed, feedback }) => {
    let state = loadState();
    state = updateStreak(state);
    const quest = getQuestById(quest_id);
    if (!quest) {
        return { content: [{ type: 'text', text: `❌ Quest "${quest_id}" not found.` }] };
    }
    if (passed) {
        const streakBonus = state.streak >= 3 ? 25 : 0;
        const totalXp = quest.xp + streakBonus;
        state.xp += totalXp;
        state.completedQuests[quest_id] = {
            score: 'pass',
            completedAt: new Date().toISOString(),
        };
        const oldLevel = getLevelInfo(state.xp - totalXp);
        const newLevel = getLevelInfo(state.xp);
        const levelUp = newLevel.level > oldLevel.level ? `\n\n🎉 **LEVEL UP!** You're now ${newLevel.emoji} **${newLevel.title}**!` : '';
        const streakMsg = streakBonus > 0 ? ` (+${streakBonus} streak bonus)` : '';
        // Check newly unlocked quests
        const completed = Object.keys(state.completedQuests);
        const newlyAvailable = getAvailableQuests(completed).filter(q => !completed.includes(q.id));
        const unlockedMsg = newlyAvailable.length > 0
            ? '\n\n🔓 **New quests unlocked:** ' + newlyAvailable.map(q => q.title).join(', ')
            : '';
        state.activeQuest = null;
        saveState(state);
        return {
            content: [{
                    type: 'text',
                    text: `# ✅ Quest Complete: ${quest.title}

**+${totalXp} XP**${streakMsg}${levelUp}

## Feedback
${feedback}${unlockedMsg}

---
*Use \`quest_status\` to see your progress, or \`start_quest\` for the next challenge.*`,
                }],
        };
    }
    else {
        state.activeQuest = null;
        saveState(state);
        return {
            content: [{
                    type: 'text',
                    text: `# ❌ Not Yet: ${quest.title}

Don't worry — this is how you learn.

## Feedback
${feedback}

---
*Use \`start_quest\` with quest_id="${quest_id}" to try again. Use \`quest_hint\` for help.*`,
                }],
        };
    }
});
server.tool('quest_hint', 'Get a hint for the active quest. Each quest has up to 3 progressive hints.', { hint_number: z.number().min(1).max(3).optional().describe('Which hint (1-3). Defaults to 1.') }, async ({ hint_number }) => {
    const state = loadState();
    if (!state.activeQuest) {
        return { content: [{ type: 'text', text: '❌ No active quest. Use `start_quest` to begin one.' }] };
    }
    const quest = getQuestById(state.activeQuest);
    if (!quest) {
        return { content: [{ type: 'text', text: '❌ Quest not found.' }] };
    }
    const idx = Math.min((hint_number || 1) - 1, quest.hints.length - 1);
    return {
        content: [{
                type: 'text',
                text: `💡 **Hint ${idx + 1}/${quest.hints.length}** for *${quest.title}*:\n\n${quest.hints[idx]}`,
            }],
    };
});
server.tool('set_name', 'Set the player\'s name for Claude Quest.', { name: z.string().describe('Player name') }, async ({ name }) => {
    const state = loadState();
    state.name = name;
    saveState(state);
    return { content: [{ type: 'text', text: `✅ Welcome, **${name}**! Use \`quest_status\` to see your quest map.` }] };
});
server.tool('reset_progress', 'Reset all Claude Quest progress. Use with caution!', { confirm: z.literal('yes').describe('Must be "yes" to confirm reset') }, async ({ confirm }) => {
    if (confirm !== 'yes') {
        return { content: [{ type: 'text', text: '❌ Pass confirm="yes" to reset.' }] };
    }
    saveState({
        name: '',
        xp: 0,
        streak: 0,
        lastActiveDate: '',
        completedQuests: {},
        activeQuest: null,
        createdAt: new Date().toISOString(),
    });
    return { content: [{ type: 'text', text: '🔄 Progress reset. Fresh start! Use `set_name` and `quest_status` to begin.' }] };
});
// ============ RESOURCES ============
server.resource('quest://progress', 'quest://progress', async () => {
    const state = loadState();
    return {
        contents: [{
                uri: 'quest://progress',
                mimeType: 'application/json',
                text: JSON.stringify(state, null, 2),
            }],
    };
});
server.resource('quest://quests', 'quest://quests', async () => {
    return {
        contents: [{
                uri: 'quest://quests',
                mimeType: 'application/json',
                text: JSON.stringify(quests.map(q => ({
                    id: q.id, title: q.title, tier: q.tier, type: q.type, xp: q.xp, prereqs: q.prereqs
                })), null, 2),
            }],
    };
});
// ============ START ============
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
}
main().catch(console.error);
