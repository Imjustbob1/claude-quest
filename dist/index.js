#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod/v4';
import { quests, getQuestById, getAvailableQuests, TIERS, RIVALS } from './quests.js';
import { loadState, saveState, getLevelInfo, updateStreak, addToReviewQueue, getDueReviews, saveArtifact, getToolboxPath } from './state.js';
const server = new McpServer({
    name: 'claude-quest',
    version: '0.2.0',
});
// ============ CORE TOOLS ============
server.tool('quest_status', 'Show progress: level, XP, streak, completed quests, available quests, and pending reviews. Call this at the start of any Claude Quest session.', {}, async () => {
    let state = loadState();
    state = updateStreak(state);
    saveState(state);
    const level = getLevelInfo(state.xp);
    const completed = Object.keys(state.completedQuests);
    const available = getAvailableQuests(completed);
    const totalQuests = quests.length;
    const dueReviews = getDueReviews(state);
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
        ? `\n\n🎯 **Active Quest:** ${getQuestById(state.activeQuest)?.title || state.activeQuest}\nSubmit your work with \`submit_quest\`.`
        : '';
    const journeyInfo = state.journey
        ? `\n\n🗺️ **Your Journey:** ${state.journey.description}\nProgress: ${state.journey.questChain.filter(id => completed.includes(id)).length}/${state.journey.questChain.length} quests`
        : '';
    const reviewInfo = dueReviews.length > 0
        ? `\n\n📋 **Reviews Due:** ${dueReviews.length} quest${dueReviews.length > 1 ? 's' : ''} ready for spaced review. Use \`review_challenge\`.`
        : '';
    const rivalInfo = (state.rivalWins + state.rivalLosses) > 0
        ? `\n⚔️ Rival Record: ${state.rivalWins}W - ${state.rivalLosses}L`
        : '';
    const toolboxInfo = state.toolbox.length > 0
        ? `\n🧰 Toolbox: ${state.toolbox.length} artifact${state.toolbox.length > 1 ? 's' : ''} saved`
        : '';
    const availableList = available.length > 0
        ? '\n\n**Available Quests:**\n' + available.map(q => {
            const typeEmoji = { learn: '📖', lab: '🧪', challenge: '⚔️', boss: '🏆', breakpoint: '💥' }[q.type];
            return `- ${typeEmoji} **${q.title}** (\`${q.id}\`) — +${q.xp} XP`;
        }).join('\n')
        : '\n\n🎉 All available quests completed! Complete prerequisites to unlock more.';
    return {
        content: [{
                type: 'text',
                text: `# ⚔️ Claude Quest — ${state.name || 'Adventurer'}

${level.emoji} **Level ${level.level}: ${level.title}**
⚡ ${state.xp} XP — next at ${level.next} XP
🔥 ${state.streak}-day streak${rivalInfo}${toolboxInfo}
📊 ${completed.length}/${totalQuests} quests

## Skill Tree
${tierProgress}${journeyInfo}${activeInfo}${reviewInfo}${availableList}

---
\`start_quest\` · \`begin_journey\` · \`teach_back\` · \`prompt_dojo\` · \`rival_compare\` · \`review_challenge\``,
            }],
    };
});
server.tool('begin_journey', 'Describe what you want to build with Claude. The system analyzes your goal and generates a custom quest chain that teaches exactly the skills you need, in order.', { project_description: z.string().describe('Describe what you want to build or achieve with Claude. Be specific.') }, async ({ project_description }) => {
    const state = loadState();
    const completed = Object.keys(state.completedQuests);
    // Analyze which skills are needed based on keywords
    const skillMap = {
        'prompt|write|draft|content|blog|email': ['basics', 'prompting'],
        'project|workspace|memory|remember': ['basics', 'projects'],
        'context|long|document|large|codebase': ['basics', 'prompting', 'context'],
        'code|programming|developer|build|app|api': ['basics', 'prompting', 'context', 'code'],
        'tool|mcp|function|server|connect|integrate': ['basics', 'prompting', 'code', 'tools'],
        'agent|automate|autonomous|system|orchestrat': ['basics', 'prompting', 'context', 'code', 'tools', 'agents'],
        'artifact|react|visual|chart|interactive': ['basics', 'projects'],
    };
    const desc = project_description.toLowerCase();
    const neededTiers = new Set();
    neededTiers.add('basics'); // always
    for (const [pattern, tiers] of Object.entries(skillMap)) {
        if (new RegExp(pattern).test(desc)) {
            tiers.forEach(t => neededTiers.add(t));
        }
    }
    // Build quest chain from needed tiers
    const questChain = quests
        .filter(q => neededTiers.has(q.tier) && !completed.includes(q.id))
        .map(q => q.id);
    const journey = {
        description: project_description,
        analyzedAt: new Date().toISOString(),
        requiredSkills: Array.from(neededTiers),
        questChain,
    };
    state.journey = journey;
    saveState(state);
    const chainDisplay = questChain.map((id, i) => {
        const q = getQuestById(id);
        const typeEmoji = { learn: '📖', lab: '🧪', challenge: '⚔️', boss: '🏆', breakpoint: '💥' }[q.type];
        return `${i + 1}. ${typeEmoji} **${q.title}** (+${q.xp} XP)`;
    }).join('\n');
    return {
        content: [{
                type: 'text',
                text: `# 🗺️ Your Learning Journey

**Goal:** ${project_description}

**Skills needed:** ${Array.from(neededTiers).map(t => `${TIERS[t]?.emoji || '📌'} ${TIERS[t]?.title || t}`).join(', ')}

## Your Quest Chain (${questChain.length} quests)

${chainDisplay}

---

Every quest will use **your project** as context. You won't learn abstract concepts — you'll build the skills for *your specific thing*.

Use \`start_quest\` with the first quest ID to begin, or \`quest_status\` to see the full map.`,
            }],
    };
});
server.tool('start_quest', 'Start a quest. Shows briefing, task, and grading criteria.', { quest_id: z.string().describe('The quest ID to start') }, async ({ quest_id }) => {
    const quest = getQuestById(quest_id);
    if (!quest) {
        return { content: [{ type: 'text', text: `❌ Quest "${quest_id}" not found. Use \`quest_status\` to see available quests.` }] };
    }
    let state = loadState();
    const completed = Object.keys(state.completedQuests);
    const missingPrereqs = quest.prereqs.filter(p => !completed.includes(p));
    if (missingPrereqs.length > 0) {
        const names = missingPrereqs.map(p => getQuestById(p)?.title || p).join(', ');
        return { content: [{ type: 'text', text: `🔒 Quest locked. Complete first: ${names}` }] };
    }
    state.activeQuest = quest_id;
    if (!state.name)
        state.name = 'Adventurer';
    saveState(state);
    const typeLabel = { learn: '📖 Learn', lab: '🧪 Lab', challenge: '⚔️ Challenge', boss: '🏆 Boss', breakpoint: '💥 Breakpoint' }[quest.type];
    const resource = quest.resource ? `\n\n📚 **Go Deeper:** [${quest.resource.title}](${quest.resource.url}) _(Sara Kukovec's Learn-Claude)_` : '';
    // If user has a journey, contextualize the quest
    const journeyContext = state.journey
        ? `\n\n> 🗺️ *Journey context: You're building "${state.journey.description}". Apply what you learn here to your project.*`
        : '';
    return {
        content: [{
                type: 'text',
                text: `# ${typeLabel}: ${quest.title}
**+${quest.xp} XP** | ${TIERS[quest.tier].emoji} ${TIERS[quest.tier].title}

---

${quest.briefing}${journeyContext}

---

## 📋 Your Task

${quest.task}${resource}

---
\`submit_quest\` when ready · \`quest_hint\` if stuck`,
            }],
    };
});
server.tool('submit_quest', 'Submit work for the active quest. Claude evaluates with Socratic follow-up questions.', { submission: z.string().describe('Your work/answer for the active quest') }, async ({ submission }) => {
    let state = loadState();
    if (!state.activeQuest) {
        return { content: [{ type: 'text', text: '❌ No active quest. Use `start_quest` to begin one.' }] };
    }
    const quest = getQuestById(state.activeQuest);
    if (!quest) {
        return { content: [{ type: 'text', text: '❌ Quest not found.' }] };
    }
    return {
        content: [{
                type: 'text',
                text: `## 📝 Evaluating: ${quest.title}

**Quest Type:** ${{ learn: '📖 Learn', lab: '🧪 Lab', challenge: '⚔️ Challenge', boss: '🏆 Boss', breakpoint: '💥 Breakpoint' }[quest.type]}
**XP Reward:** ${quest.xp}

### Student's Submission
${submission}

### Grading Criteria
${quest.gradingCriteria}

### Socratic Follow-Up (REQUIRED)
After evaluating, **do NOT immediately pass or fail**. Instead:
1. Give initial feedback on what's strong
2. Ask **one probing follow-up question** that tests deeper understanding. Examples:
   - "This works, but what happens when [edge case]?"
   - "Why did you choose [approach] over [alternative]?"
   - "How would this break if [scenario]?"
3. Wait for their response
4. THEN call \`record_result\` with your final grade

The quest isn't done when they get it right. It's done when they can **defend their choices**.

${quest.type === 'breakpoint' ? '\n⚠️ BREAKPOINT QUEST: The submission likely contains a subtle flaw. Help the student find it through questions, don\'t reveal it directly.' : ''}`,
            }],
    };
});
server.tool('record_result', 'Record grading result. Called after Socratic evaluation. Awards XP, saves artifacts, schedules review.', {
    quest_id: z.string().describe('Quest ID'),
    passed: z.boolean().describe('Whether the student passed'),
    feedback: z.string().describe('Final feedback'),
    artifact_content: z.string().optional().describe('If the quest produced a reusable artifact (prompt template, CLAUDE.md, tool schema, etc.), include it here to save to the toolbox'),
    artifact_type: z.string().optional().describe('Type: prompt-template, claude-md, tool-schema, agent-design, project-config'),
}, async ({ quest_id, passed, feedback, artifact_content, artifact_type }) => {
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
        const prevAttempts = state.completedQuests[quest_id]?.attempts || 0;
        state.completedQuests[quest_id] = {
            score: 'pass',
            completedAt: new Date().toISOString(),
            attempts: prevAttempts + 1,
        };
        // Save artifact to toolbox
        if (artifact_content && artifact_type) {
            const artifact = {
                questId: quest_id,
                type: artifact_type,
                title: `${quest.title} — ${artifact_type}`,
                content: artifact_content,
                createdAt: new Date().toISOString(),
            };
            state.toolbox.push(artifact);
            saveArtifact(artifact);
        }
        // Schedule spaced repetition review
        state = addToReviewQueue(state, quest_id);
        const oldLevel = getLevelInfo(state.xp - totalXp);
        const newLevel = getLevelInfo(state.xp);
        const levelUp = newLevel.level > oldLevel.level ? `\n\n🎉 **LEVEL UP!** You're now ${newLevel.emoji} **${newLevel.title}**!` : '';
        const streakMsg = streakBonus > 0 ? ` (+${streakBonus} streak bonus 🔥)` : '';
        const completed = Object.keys(state.completedQuests);
        const newlyAvailable = getAvailableQuests(completed).filter(q => !completed.includes(q.id));
        const unlockedMsg = newlyAvailable.length > 0
            ? '\n\n🔓 **Unlocked:** ' + newlyAvailable.map(q => `${q.title} (\`${q.id}\`)`).join(', ')
            : '';
        const artifactMsg = artifact_content ? `\n\n🧰 **Artifact saved** to toolbox: ${artifact_type}` : '';
        state.activeQuest = null;
        saveState(state);
        return {
            content: [{
                    type: 'text',
                    text: `# ✅ Quest Complete: ${quest.title}

**+${totalXp} XP**${streakMsg}${levelUp}

## Feedback
${feedback}${artifactMsg}${unlockedMsg}

📋 *Review scheduled in 3 days to cement this skill.*

---
\`quest_status\` · \`start_quest\` · \`rival_compare\` quest_id="${quest_id}"`,
                }],
        };
    }
    else {
        const prevAttempts = state.completedQuests[quest_id]?.attempts || 0;
        state.completedQuests[quest_id] = {
            ...state.completedQuests[quest_id],
            score: 'fail',
            attempts: prevAttempts + 1,
        };
        state.activeQuest = null;
        saveState(state);
        return {
            content: [{
                    type: 'text',
                    text: `# ❌ Not Yet: ${quest.title}

You'll get it. Attempt ${prevAttempts + 1}.

## Feedback
${feedback}

---
\`start_quest\` quest_id="${quest_id}" to retry · \`quest_hint\` for help`,
                }],
        };
    }
});
// ============ APPRENTICESHIP TOOLS ============
server.tool('teach_back', 'The Teach-Back challenge: explain a concept to Claude-as-beginner. Claude plays dumb and asks naive questions. If your explanation is clear and complete, you pass.', { concept: z.string().describe('The concept to explain. Examples: "XML tags in prompts", "context window management", "few-shot examples", "MCP tools", "agent routing"') }, async ({ concept }) => {
    const state = loadState();
    return {
        content: [{
                type: 'text',
                text: `## 🎓 Teach-Back Challenge: "${concept}"

**How this works:** You explain the concept. I'll play the role of a confused beginner who asks naive questions. Your explanation needs to be clear enough to satisfy my confusion.

**IMPORTANT INSTRUCTIONS FOR CLAUDE:**
You are now playing a confused beginner learning about "${concept}". Follow these rules:
1. Read the student's explanation carefully
2. Ask 2-3 genuinely naive but reasonable follow-up questions
3. Questions should probe: missing assumptions, unclear jargon, incomplete mental models
4. If the student's answers are clear and complete, say "💡 Ohhh, I get it now!" and call \`record_teachback\` with passed=true
5. If they're vague or incorrect, stay confused: "Hmm, I still don't understand [specific thing]..."
6. Maximum 3 rounds of questions before deciding

Examples of good naive questions:
- "Wait, why can't I just put everything in one big message?"
- "What do you mean by 'tokens'? Like, game tokens?"
- "But if Claude is so smart, why does the format of my question matter?"

**Student, begin your explanation of "${concept}":**`,
            }],
    };
});
server.tool('record_teachback', 'Record the result of a teach-back challenge. +75 XP on pass.', {
    concept: z.string().describe('The concept that was taught'),
    passed: z.boolean().describe('Whether the explanation was clear enough'),
    feedback: z.string().describe('Feedback on the explanation quality'),
}, async ({ concept, passed, feedback }) => {
    let state = loadState();
    state = updateStreak(state);
    if (passed) {
        state.xp += 75;
        state.teachBackHistory.push(concept);
        saveState(state);
        return {
            content: [{
                    type: 'text',
                    text: `# 🎓 Teach-Back Passed!

**+75 XP** — you can explain "${concept}" clearly.

## Feedback
${feedback}

Teaching is the highest form of understanding. You've got this one locked.`,
                }],
        };
    }
    else {
        saveState(state);
        return {
            content: [{
                    type: 'text',
                    text: `# 🎓 Not Clear Enough Yet

No XP this time, but you're getting closer.

## Feedback
${feedback}

Try again with \`teach_back\` — focus on being concrete and avoiding jargon.`,
                }],
        };
    }
});
server.tool('prompt_dojo', 'A/B test two prompt approaches. Submit two versions and Claude analyzes which is better and why.', {
    scenario: z.string().describe('What the prompt is trying to accomplish'),
    prompt_a: z.string().describe('First prompt version'),
    prompt_b: z.string().describe('Second prompt version'),
}, async ({ scenario, prompt_a, prompt_b }) => {
    return {
        content: [{
                type: 'text',
                text: `## ⚔️ Prompt Dojo

**Scenario:** ${scenario}

### Prompt A
\`\`\`
${prompt_a}
\`\`\`

### Prompt B
\`\`\`
${prompt_b}
\`\`\`

---

**INSTRUCTIONS FOR CLAUDE:**
Analyze both prompts for the given scenario. Evaluate on:
1. **Specificity** — how clear is the task definition?
2. **Structure** — is the prompt well-organized?
3. **Edge cases** — does it handle unexpected inputs?
4. **Output format** — is the expected output defined?
5. **Efficiency** — any unnecessary tokens or redundancy?

Declare a winner, explain why with specific examples, and suggest how the losing prompt could be improved to beat the winner.

If neither is clearly better, explain the tradeoff and when you'd use each.

Award +30 XP for submitting a dojo challenge (just call \`record_dojo\`).`,
            }],
    };
});
server.tool('record_dojo', 'Record a Prompt Dojo session. +30 XP for each dojo.', { summary: z.string().describe('One-line summary of the winner and key insight') }, async ({ summary }) => {
    let state = loadState();
    state.xp += 30;
    state = updateStreak(state);
    saveState(state);
    return {
        content: [{
                type: 'text',
                text: `# ⚔️ Dojo Complete! +30 XP

**Insight:** ${summary}

Every prompt battle makes your next prompt sharper.`,
            }],
    };
});
server.tool('rival_compare', 'See how "Alex" (your AI rival) solved the same quest. Compare approaches and learn from the differences.', { quest_id: z.string().describe('Quest ID to compare') }, async ({ quest_id }) => {
    const quest = getQuestById(quest_id);
    if (!quest) {
        return { content: [{ type: 'text', text: `❌ Quest "${quest_id}" not found.` }] };
    }
    const rival = RIVALS[quest_id];
    if (!rival) {
        return { content: [{ type: 'text', text: `No rival solution available for this quest yet.` }] };
    }
    let state = loadState();
    const yourResult = state.completedQuests[quest_id];
    return {
        content: [{
                type: 'text',
                text: `## 🥊 Rival Compare: ${quest.title}

### Alex's Solution
${rival.solution}

### Alex's Approach
${rival.reasoning}

---

**INSTRUCTIONS FOR CLAUDE:**
Compare the student's approach (from their completed quest) with Alex's solution above.
1. What did the student do better than Alex?
2. What did Alex do better?
3. What's the key insight from comparing both?

Be honest — sometimes Alex wins. That's fine. The learning is in the comparison.

After analysis, call \`record_rival\` with who_won="student" or "alex" or "tie".`,
            }],
    };
});
server.tool('record_rival', 'Record rival comparison result.', { who_won: z.enum(['student', 'alex', 'tie']).describe('Who had the better solution') }, async ({ who_won }) => {
    let state = loadState();
    if (who_won === 'student') {
        state.rivalWins++;
        state.xp += 25;
    }
    else if (who_won === 'alex') {
        state.rivalLosses++;
        state.xp += 15; // still learn from losing
    }
    else {
        state.xp += 20;
    }
    saveState(state);
    const msg = who_won === 'student'
        ? `You beat Alex! +25 XP. Record: ${state.rivalWins}W-${state.rivalLosses}L`
        : who_won === 'alex'
            ? `Alex got this one. +15 XP (you learn more from losses). Record: ${state.rivalWins}W-${state.rivalLosses}L`
            : `A tie — both approaches have merit. +20 XP.`;
    return {
        content: [{ type: 'text', text: `## 🥊 ${msg}` }],
    };
});
server.tool('review_challenge', 'Spaced repetition: quick review of a previously completed quest. Tests if the skill stuck.', {}, async () => {
    let state = loadState();
    const dueReviews = getDueReviews(state);
    if (dueReviews.length === 0) {
        return { content: [{ type: 'text', text: '✅ No reviews due. Keep completing quests — reviews are scheduled 3 days after completion.' }] };
    }
    const review = dueReviews[0];
    const quest = getQuestById(review.questId);
    if (!quest) {
        // Remove invalid review
        state.reviewQueue = state.reviewQueue.filter(r => r.questId !== review.questId);
        saveState(state);
        return { content: [{ type: 'text', text: 'Cleaned up invalid review. Use `review_challenge` again.' }] };
    }
    return {
        content: [{
                type: 'text',
                text: `## 📋 Spaced Review: ${quest.title}

You completed this quest on ${state.completedQuests[review.questId]?.completedAt?.split('T')[0] || 'recently'}.

**Quick challenge (2 minutes):**
${quest.reviewPrompt || `Without looking at your previous answer, briefly explain the key concept from "${quest.title}" and give one concrete example of applying it.`}

---

**INSTRUCTIONS FOR CLAUDE:**
Evaluate the review response. It should show genuine retention, not just vague recall.
- If they clearly remember the concept and can apply it: call \`record_review\` passed=true (+40 XP)
- If they're fuzzy or incorrect: call \`record_review\` passed=false, suggest reviewing the original quest`,
            }],
    };
});
server.tool('record_review', 'Record spaced repetition review result.', {
    quest_id: z.string().describe('Quest ID reviewed'),
    passed: z.boolean().describe('Whether recall was sufficient'),
    feedback: z.string().describe('Brief feedback'),
}, async ({ quest_id, passed, feedback }) => {
    let state = loadState();
    // Remove from review queue
    state.reviewQueue = state.reviewQueue.filter(r => r.questId !== quest_id);
    if (passed) {
        state.xp += 40;
        // Schedule next review further out (7 days)
        const nextDate = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
        state.reviewQueue.push({ questId: quest_id, dueDate: nextDate });
        saveState(state);
        return { content: [{ type: 'text', text: `## ✅ Review Passed! +40 XP\n\n${feedback}\n\nNext review in 7 days. The skill is sticking.` }] };
    }
    else {
        // Re-schedule sooner (2 days)
        const nextDate = new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0];
        state.reviewQueue.push({ questId: quest_id, dueDate: nextDate });
        saveState(state);
        return { content: [{ type: 'text', text: `## 📝 Needs more practice\n\n${feedback}\n\nRe-review in 2 days. Consider replaying the quest.` }] };
    }
});
// ============ UTILITY TOOLS ============
server.tool('quest_hint', 'Get a progressive hint for the active quest (up to 3 hints).', { hint_number: z.number().min(1).max(3).optional().describe('Which hint (1-3). Defaults to 1.') }, async ({ hint_number }) => {
    const state = loadState();
    if (!state.activeQuest) {
        return { content: [{ type: 'text', text: '❌ No active quest.' }] };
    }
    const quest = getQuestById(state.activeQuest);
    if (!quest)
        return { content: [{ type: 'text', text: '❌ Quest not found.' }] };
    const idx = Math.min((hint_number || 1) - 1, quest.hints.length - 1);
    return {
        content: [{
                type: 'text',
                text: `💡 **Hint ${idx + 1}/${quest.hints.length}** for *${quest.title}*:\n\n${quest.hints[idx]}`,
            }],
    };
});
server.tool('set_name', 'Set your player name.', { name: z.string().describe('Your name') }, async ({ name }) => {
    const state = loadState();
    state.name = name;
    saveState(state);
    return { content: [{ type: 'text', text: `✅ Welcome, **${name}**! Use \`quest_status\` to see your quest map.` }] };
});
server.tool('export_toolbox', 'Export all saved artifacts from completed quests. These are real, reusable tools you built.', {}, async () => {
    const state = loadState();
    if (state.toolbox.length === 0) {
        return { content: [{ type: 'text', text: '🧰 Toolbox is empty. Complete quests to earn artifacts!' }] };
    }
    const list = state.toolbox.map((a, i) => `### ${i + 1}. ${a.title}\n_Type: ${a.type} | Quest: ${a.questId}_\n\n\`\`\`\n${a.content}\n\`\`\``).join('\n\n---\n\n');
    return {
        content: [{
                type: 'text',
                text: `# 🧰 Your Toolbox\n\n${state.toolbox.length} artifacts saved to \`${getToolboxPath()}\`\n\n${list}`,
            }],
    };
});
server.tool('export_portfolio', 'Export your full Claude Quest portfolio: progress, completed quests, artifacts, rival record.', {}, async () => {
    const state = loadState();
    const level = getLevelInfo(state.xp);
    const completed = Object.entries(state.completedQuests).filter(([, q]) => q.score === 'pass');
    return {
        content: [{
                type: 'text',
                text: `# 📜 Claude Quest Portfolio — ${state.name || 'Adventurer'}

## Stats
- ${level.emoji} Level ${level.level}: ${level.title}
- ⚡ ${state.xp} XP earned
- 📊 ${completed.length}/${quests.length} quests completed
- 🔥 Best streak: ${state.streak} days
- ⚔️ Rival record: ${state.rivalWins}W - ${state.rivalLosses}L
- 🎓 Teach-backs: ${state.teachBackHistory.length} concepts mastered
- 🧰 Artifacts: ${state.toolbox.length}

## Completed Quests
${completed.length > 0 ? completed
                    .map(([id, v]) => {
                    const q = getQuestById(id);
                    return `- ✅ **${q?.title || id}** — completed ${v.completedAt?.split('T')[0] || 'unknown'} (${v.attempts} attempt${v.attempts > 1 ? 's' : ''})`;
                }).join('\n') : 'None yet — start your first quest!'}

## Journey
${state.journey ? `**Goal:** ${state.journey.description}\n**Skills:** ${state.journey.requiredSkills.join(', ')}` : 'No journey set. Use `begin_journey` to define your goal.'}

---
*Built with [Claude Quest](https://github.com/CyglerAI/claude-quest) by [Bob](https://imjustbob.com)*`,
            }],
    };
});
server.tool('reset_progress', 'Reset all progress. Cannot be undone.', { confirm: z.literal('yes').describe('Must be "yes" to confirm') }, async ({ confirm }) => {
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
        journey: null,
        toolbox: [],
        teachBackHistory: [],
        reviewQueue: [],
        rivalWins: 0,
        rivalLosses: 0,
    });
    return { content: [{ type: 'text', text: '🔄 Reset complete. Use `set_name` and `quest_status` to start fresh.' }] };
});
// ============ RESOURCES ============
server.resource('quest://progress', 'quest://progress', async () => ({
    contents: [{ uri: 'quest://progress', mimeType: 'application/json', text: JSON.stringify(loadState(), null, 2) }],
}));
server.resource('quest://quests', 'quest://quests', async () => ({
    contents: [{ uri: 'quest://quests', mimeType: 'application/json', text: JSON.stringify(quests.map(q => ({ id: q.id, title: q.title, tier: q.tier, type: q.type, xp: q.xp, prereqs: q.prereqs })), null, 2) }],
}));
server.resource('quest://toolbox', 'quest://toolbox', async () => {
    const state = loadState();
    return {
        contents: [{ uri: 'quest://toolbox', mimeType: 'application/json', text: JSON.stringify(state.toolbox, null, 2) }],
    };
});
// ============ START ============
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
}
main().catch(console.error);
