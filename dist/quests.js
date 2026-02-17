// Quest definitions — each quest is a real, hands-on task graded by Claude
export const TIERS = {
    basics: { title: 'Claude Basics', emoji: '💬', order: 0 },
    prompting: { title: 'Prompt Engineering', emoji: '✍️', order: 1 },
    projects: { title: 'Projects & Memory', emoji: '📁', order: 2 },
    context: { title: 'Context Engineering', emoji: '🧬', order: 3 },
    code: { title: 'Claude Code', emoji: '💻', order: 4 },
    tools: { title: 'Tool Use & MCP', emoji: '🔌', order: 5 },
    agents: { title: 'Agent Design', emoji: '🤖', order: 6 },
};
export const quests = [
    // === BASICS ===
    {
        id: 'basics-1',
        title: 'First Contact',
        tier: 'basics',
        type: 'learn',
        xp: 50,
        prereqs: [],
        briefing: `Welcome to Claude Quest! 🎮

You're about to learn Claude by actually using it. No multiple choice — you'll do real work and I'll grade it.

Let's start simple. Claude has three model tiers:
- **Opus 4.6** — most capable, deep reasoning
- **Sonnet 4.5** — balanced, great for coding  
- **Haiku 4.5** — fastest, cheapest

Each serves a different purpose. Your first task is easy.`,
        task: 'Explain in 2-3 sentences: when would you choose Haiku over Opus? Give a concrete example of a task suited for each.',
        hints: [
            'Think about the tradeoff: speed/cost vs. capability',
            'Haiku is great for high-volume, simple tasks. Opus shines on complex reasoning.',
        ],
        gradingCriteria: `Grade the user's response. They should demonstrate understanding that:
1. Haiku is for fast, simple, high-volume tasks (classification, extraction, routing)
2. Opus is for complex reasoning, nuanced analysis, creative work
3. They give at least one concrete example for each
Award PASS if they show genuine understanding (not just restating the model names). Be encouraging but honest.`,
        resource: { title: 'Models Overview', url: 'https://docs.anthropic.com/en/docs/about-claude/models/overview' },
    },
    {
        id: 'basics-2',
        title: 'The Artifact Forge',
        tier: 'basics',
        type: 'lab',
        xp: 100,
        prereqs: ['basics-1'],
        briefing: `Claude can create **Artifacts** — live, interactive outputs like React apps, charts, SVGs, and documents. They render right in the conversation.

Artifacts can:
- Use React with hooks and state
- Have up to 20MB persistent storage
- Be shared via public links
- Call external APIs

Your task: create something with an Artifact.`,
        task: 'Ask me to create an Artifact for you. It can be anything: a calculator, a color picker, a mini-game, a data visualizer. Describe what you want in detail. I\'ll build it, and then you tell me what you\'d change to make it better.',
        hints: [
            'Be specific! "Make a calculator" is okay, but "Make a tip calculator that splits between friends" is better.',
            'After I build it, look at the code and suggest an improvement. This teaches you how to iterate on Artifacts.',
        ],
        gradingCriteria: `This is a two-part quest:
1. FIRST: The user should describe an Artifact they want. Create it for them as an actual Artifact.
2. THEN: The user should suggest a specific improvement or modification.
Award PASS if they: (a) gave a clear Artifact request, and (b) suggested a meaningful improvement after seeing the result. The point is learning the iterate-on-artifacts workflow.`,
        resource: { title: 'What Are Artifacts', url: 'https://support.claude.com/en/articles/9487310-what-are-artifacts-and-how-do-i-use-them' },
    },
    {
        id: 'basics-3',
        title: 'Memory Lane',
        tier: 'basics',
        type: 'lab',
        xp: 100,
        prereqs: ['basics-1'],
        briefing: `Claude has **Memory** — it remembers things about you across conversations. Your name, preferences, technical level, working style.

Memory builds automatically from conversations, but you can also view, edit, and delete entries in Settings > Memory.

Understanding Memory is key because it affects every conversation you have.`,
        task: 'Check your Claude Memory (Settings > Memory) and tell me: (1) How many memories does Claude have about you? (2) Is there anything incorrect or outdated? (3) What\'s one thing you wish Claude remembered about you that it doesn\'t?',
        hints: [
            'Go to claude.ai > Settings > Memory to see what Claude knows about you',
            'If you\'re new, you might have zero memories — that\'s fine! Tell me that and what you\'d want Claude to remember.',
        ],
        gradingCriteria: `The user should report on their actual Claude Memory. Award PASS if they:
1. Checked their memory (or honestly reported they're new/have none)
2. Reflected on accuracy of stored memories
3. Identified something useful Claude should remember
This quest is about awareness of the Memory feature, not about having lots of memories.`,
    },
    // === PROMPTING ===
    {
        id: 'prompt-1',
        title: 'Structure & Tags',
        tier: 'prompting',
        type: 'learn',
        xp: 50,
        prereqs: ['basics-1'],
        briefing: `The foundation of prompt engineering: **structure**.

Claude responds dramatically better to organized prompts. The key technique: **XML tags**.

\`\`\`xml
<role>You are a senior code reviewer</role>
<context>Reviewing a Python FastAPI application</context>
<instructions>
- Check for security vulnerabilities
- Suggest performance improvements
- Be specific with line references
</instructions>
\`\`\`

Tags help Claude understand what's what. They're like labeled sections in a document.`,
        task: 'Write a structured prompt using XML tags that asks Claude to analyze a piece of writing. Include at least: a <role> tag, an <instructions> tag with 3+ specific criteria, and a <format> tag describing the desired output format. Then paste a short paragraph (anything — a tweet, email, recipe) as the content to analyze.',
        hints: [
            'Good roles are specific: "You are an editor at The New York Times" beats "You are helpful"',
            'Instructions should be concrete and actionable, not vague',
            'The format tag tells Claude exactly how to structure its response',
        ],
        gradingCriteria: `Evaluate the user's structured prompt. Award PASS if:
1. Uses XML tags correctly (at minimum role, instructions, format)
2. The role is specific enough to be useful (not just "be helpful")
3. Instructions contain 3+ concrete, actionable criteria
4. Format tag describes a clear output structure
5. They included actual content to analyze
Provide specific feedback on what makes their prompt good or how to improve it.`,
        resource: { title: 'Prompt Engineering Guide', url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview' },
    },
    {
        id: 'prompt-2',
        title: 'Chain of Thought',
        tier: 'prompting',
        type: 'lab',
        xp: 100,
        prereqs: ['prompt-1'],
        briefing: `**Chain-of-thought** prompting asks Claude to show its reasoning before answering. This dramatically improves accuracy on complex tasks.

Simple version: "Think step by step."
Better version: "Before answering, work through this problem in <thinking> tags."

The magic: when Claude writes out its reasoning, it catches its own mistakes. It's like thinking aloud during a math test.`,
        task: 'Design a prompt that uses chain-of-thought to solve a tricky problem. Pick one: (a) a logic puzzle, (b) a multi-step math problem, or (c) a "who said what" scenario with 4+ characters. Your prompt must explicitly instruct Claude to reason in <thinking> tags before giving the final answer.',
        hints: [
            'The problem should be hard enough that just guessing would fail',
            'Your prompt should say something like: "Before answering, reason through each step in <thinking> tags"',
            'Try it yourself first without chain-of-thought, then with — compare the results',
        ],
        gradingCriteria: `Evaluate the chain-of-thought prompt. Award PASS if:
1. The problem is genuinely complex (not trivially solvable)
2. The prompt explicitly instructs step-by-step reasoning in thinking tags
3. The prompt structure would actually improve Claude's accuracy vs. a direct question
Bonus: if the user tested both approaches and compared results. Give feedback on the problem complexity and prompt structure.`,
    },
    {
        id: 'prompt-3',
        title: 'The Few-Shot Master',
        tier: 'prompting',
        type: 'challenge',
        xp: 200,
        prereqs: ['prompt-1'],
        briefing: `**Few-shot prompting** is the most reliable way to control Claude's output format. You show 2-3 examples of input → output, and Claude follows the pattern.

This is how you go from "Claude sometimes formats it right" to "Claude always formats it exactly like this."

Challenge time. You have one shot.`,
        task: 'Create a few-shot prompt with exactly 3 examples that teaches Claude a custom output format of your own design. The format should be non-obvious — something Claude wouldn\'t naturally produce. Then show me Claude\'s output on a new input that wasn\'t in your examples. The output must match your custom format perfectly.',
        hints: [
            'Invent a unique format: maybe a rating system with custom symbols, a specific markdown structure, or a scoring rubric',
            'Your 3 examples should cover different cases to show the pattern clearly',
            'Test with an input that\'s different enough to prove Claude learned the pattern, not just memorized examples',
        ],
        gradingCriteria: `This is a Challenge quest — grade strictly. Award PASS only if:
1. The custom format is genuinely non-obvious (Claude wouldn't produce it without examples)
2. Exactly 3 well-structured examples are provided
3. The test input is meaningfully different from the examples
4. Claude's output on the test input correctly follows the custom format
5. The few-shot technique is properly executed (clear input/output pairs)
If any element is weak, give specific feedback on what to fix and award FAIL.`,
    },
    // === PROJECTS ===
    {
        id: 'project-1',
        title: 'Your First Project',
        tier: 'projects',
        type: 'lab',
        xp: 100,
        prereqs: ['basics-2'],
        briefing: `**Projects** are Claude's killer feature for sustained work. A Project is a persistent workspace with:
- Custom instructions Claude reads every time
- Uploaded reference files
- All conversations organized under one topic

Think of it like giving Claude a briefing packet before every meeting.`,
        task: 'Create a Claude Project for something you actually work on (coding, writing, research, etc.). Write custom instructions that include: (1) Claude\'s role, (2) your preferences/constraints, (3) at least one "always do" and one "never do" rule. Tell me what you created and paste your custom instructions.',
        hints: [
            'Pick a real use case you\'ll actually use, not a throwaway test',
            'Good instructions are specific: "Always use TypeScript, never use any" beats "write good code"',
            'The "never do" rules prevent Claude\'s common defaults that annoy you',
        ],
        gradingCriteria: `Award PASS if the user:
1. Created a Project for a genuine use case (not just "test project")
2. Custom instructions include a clear role definition
3. Instructions include specific preferences/constraints
4. Has at least one "always" and one "never" rule
5. Instructions are specific enough to meaningfully change Claude's behavior
Give feedback on how to make the instructions even more effective.`,
        resource: { title: 'How to Use Projects', url: 'https://support.claude.com/en/articles/9517075-what-are-projects' },
    },
    // === CONTEXT ENGINEERING ===
    {
        id: 'context-1',
        title: 'The 50% Rule',
        tier: 'context',
        type: 'learn',
        xp: 50,
        prereqs: ['prompt-2', 'project-1'],
        briefing: `Here's the most important thing most Claude users don't know:

**Claude's accuracy degrades past 50% context utilization.**

The context window (200K tokens for Opus) isn't just a limit — it's a resource. Filling it with everything "just in case" actively hurts quality. This is why **context engineering** — managing what's in the window — matters more than any single prompt technique.

Key principles:
- Load information just-in-time, not all upfront
- Summarize older conversation turns (compaction)
- Use tools to fetch data on demand instead of pre-loading
- Keep the most relevant information near the end (recency bias)`,
        task: 'Describe a real scenario where you\'d need to process more information than fits well in a single context window. Then design a strategy: how would you break it up? What goes in the system prompt vs. fetched on demand? When would you compact/summarize?',
        hints: [
            'Think: analyzing a large codebase, processing many documents, a long research session',
            'The answer isn\'t "use a bigger model" — it\'s about what information is active vs. archived',
            'Tools + retrieval is the key pattern: don\'t load everything, search for what you need',
        ],
        gradingCriteria: `Award PASS if the user:
1. Describes a realistic scenario with genuine context pressure
2. Shows understanding that more context ≠ better (the 50% rule)
3. Proposes a strategy using at least 2 of: just-in-time retrieval, compaction, tool-based search, context segmentation
4. Explains what stays persistent (system prompt) vs. fetched on demand
This tests conceptual understanding of context engineering, not implementation.`,
        resource: { title: 'Context Engineering for AI Agents', url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents' },
    },
    // === CLAUDE CODE ===
    {
        id: 'code-1',
        title: 'Terminal Power',
        tier: 'code',
        type: 'lab',
        xp: 100,
        prereqs: ['context-1'],
        briefing: `**Claude Code** is Claude running in your terminal. It can:
- Read and understand entire codebases
- Write, edit, and create files
- Run terminal commands and tests
- Manage Git workflows
- Use MCP tools

The key config file is **CLAUDE.md** — a markdown file at your project root that gives Claude Code persistent context about your project.`,
        task: 'Write a CLAUDE.md file for a real or hypothetical project. It should include: (1) project description, (2) tech stack, (3) coding conventions, (4) at least 3 specific rules Claude Code should follow, (5) common commands. Keep it under 200 lines (that\'s the recommended limit for the entrypoint). Paste it here.',
        hints: [
            'A good CLAUDE.md reads like a briefing for a new senior developer joining the project',
            'Be specific: "Use pnpm not npm" and "Always run tests before committing" are good rules',
            'Include things Claude tends to get wrong or assume incorrectly about your project',
        ],
        gradingCriteria: `Award PASS if the CLAUDE.md:
1. Has a clear project description (what it is, what it does)
2. Specifies the tech stack
3. Lists concrete coding conventions (not vague "write good code")
4. Has 3+ specific, actionable rules
5. Includes useful commands (build, test, deploy)
6. Is under 200 lines and well-organized
7. Would genuinely help Claude Code work effectively on this project
Give specific feedback on what's strong and what could be improved.`,
        resource: { title: 'Claude Code Docs', url: 'https://code.claude.com/docs/en/overview' },
    },
    // === TOOLS & MCP ===
    {
        id: 'tools-1',
        title: 'Tool Schema Design',
        tier: 'tools',
        type: 'lab',
        xp: 100,
        prereqs: ['code-1'],
        briefing: `Claude can use **tools** — functions you define that Claude can call. The key is the **tool schema**: a JSON description of the function's name, purpose, and parameters.

Good schemas have:
- Clear, descriptive names
- Detailed descriptions (Claude reads these to decide when to use the tool)
- Well-typed parameters with descriptions
- Required vs. optional parameters`,
        task: 'Design 3 tool schemas (in JSON) for an MCP server of your choice. Pick a real use case: a weather service, a database query tool, a file manager, etc. Each tool should have a name, description, and parameters with types and descriptions. Focus on making the schemas so clear that Claude would know exactly when and how to use each tool.',
        hints: [
            'The description is the most important field — it tells Claude WHEN to use the tool',
            'Parameter descriptions should explain constraints: "ISO date format", "max 100 characters"',
            'Think about edge cases: what happens with missing optional params?',
        ],
        gradingCriteria: `Award PASS if:
1. Three tool schemas are provided in valid JSON structure
2. Names are clear and follow conventions (verb_noun or similar)
3. Descriptions are detailed enough for Claude to know when to call each tool
4. Parameters have types, descriptions, and sensible required/optional designations
5. The tools form a coherent set for a real use case
6. Schemas would actually work with the MCP/tool-use protocol
Give feedback on description quality and parameter design.`,
        resource: { title: 'Tool Use Overview', url: 'https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/overview' },
    },
    // === AGENT DESIGN (Boss) ===
    {
        id: 'agent-boss',
        title: 'Design Your Agent',
        tier: 'agents',
        type: 'boss',
        xp: 500,
        prereqs: ['tools-1'],
        briefing: `Final boss. 🏆

You've learned the building blocks: prompting, projects, context management, Claude Code, and tool use. Now put it all together.

Anthropic's key insight: **start simple**. Most tasks don't need multi-agent orchestration. An augmented LLM with good tools handles 80% of use cases. The patterns:
1. Augmented LLM (retrieval + tools + memory)
2. Prompt chaining (sequential steps with checks)
3. Routing (classify → specialized handlers)
4. Parallelization (split → process → aggregate)
5. Orchestrator-workers (one brain, many hands)`,
        task: `Design a complete agent system for a real problem you care about. Provide:
1. **Problem statement** — what does this agent solve?
2. **Architecture** — which pattern(s) from above? Why?
3. **CLAUDE.md** — the agent's core instructions (abbreviated)
4. **Tools** — 3-5 tool schemas the agent needs
5. **Context strategy** — what's persistent vs. fetched on demand?
6. **Model routing** — which model for which sub-task?
7. **Failure modes** — what can go wrong and how do you handle it?`,
        hints: [
            'Pick something you\'d actually build, not a hypothetical',
            'Start with the simplest architecture that could work, then justify any complexity',
            'Failure modes are the differentiator between a demo and a production system',
            'Think about cost: if this runs 1000 times/day, which parts use Haiku vs. Opus?',
        ],
        gradingCriteria: `This is the BOSS quest. Grade thoroughly but fairly. Award PASS if:
1. Problem statement is clear, specific, and genuinely useful
2. Architecture choice is justified (not just "I'll use all 5 patterns")
3. CLAUDE.md is well-structured with clear rules (can be abbreviated)
4. Tool schemas are realistic and well-designed
5. Context strategy shows understanding of the 50% rule and just-in-time retrieval
6. Model routing makes cost/capability tradeoffs explicit
7. At least 3 failure modes are identified with concrete mitigations
This should feel like a real system design, not a textbook answer. Give detailed feedback on every section.`,
        resource: { title: 'Building Effective Agents', url: 'https://www.anthropic.com/engineering/building-effective-agents' },
    },
];
export function getQuestById(id) {
    return quests.find(q => q.id === id);
}
export function getQuestsByTier(tier) {
    return quests.filter(q => q.tier === tier);
}
export function getAvailableQuests(completed) {
    return quests.filter(q => !completed.includes(q.id) && q.prereqs.every(p => completed.includes(p)));
}
