// Quest definitions — hands-on tasks graded by Claude with Socratic dialogue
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

You learn Claude by *using* Claude. No multiple choice — you do real work, I grade it, and we discuss.

Claude has three model tiers:
- **Opus 4.6** — most capable, deep reasoning, complex analysis
- **Sonnet 4.5** — balanced, excellent for coding and general work
- **Haiku 4.5** — fastest, cheapest, great for high-volume simple tasks

Each serves a different purpose. Understanding when to use which is the first real skill.`,
        task: 'Explain in 2-3 sentences: when would you choose Haiku over Opus? Give a concrete example of a task suited for each.',
        hints: [
            'Think about the tradeoff: speed/cost vs. capability',
            'Haiku is great for: classification, extraction, routing, simple Q&A. Opus for: complex analysis, nuanced writing, multi-step reasoning.',
        ],
        gradingCriteria: `Grade the response. They should demonstrate understanding that:
1. Haiku is for fast, simple, high-volume tasks (classification, extraction, routing)
2. Opus is for complex reasoning, nuanced analysis, creative work
3. At least one concrete example for each
Award PASS if they show genuine understanding. Be encouraging but honest.`,
        reviewPrompt: 'Without looking at notes: name one task ideal for Haiku and one ideal for Opus. Why does the distinction matter for production systems?',
        resource: { title: 'Models Overview', url: 'https://docs.anthropic.com/en/docs/about-claude/models/overview' },
    },
    {
        id: 'basics-2',
        title: 'The Artifact Forge',
        tier: 'basics',
        type: 'lab',
        xp: 100,
        prereqs: ['basics-1'],
        briefing: `Claude can create **Artifacts** — live, interactive outputs right in the conversation. React apps, charts, SVGs, documents.

Artifacts can:
- Use React with hooks and state
- Have up to 20MB persistent storage
- Be shared via public links

The skill isn't asking Claude to make an Artifact. It's learning to *iterate* on one.`,
        task: 'Ask me to create an Artifact for you — something useful, not just a demo. Describe it in detail. After I build it, identify one specific improvement and ask for it. Submit both your original request and your iteration feedback.',
        hints: [
            'Be specific! "Make a tip calculator that splits between friends with custom tip percentages" beats "Make a calculator"',
            'The iteration is the real skill — look for UX improvements, edge cases, or features',
        ],
        gradingCriteria: `Two-part quest:
1. FIRST: Create the requested Artifact for the user.
2. THEN: The user should identify a meaningful improvement.
Award PASS if: (a) clear, detailed Artifact request, and (b) the improvement suggestion shows genuine UX or functionality thinking, not just cosmetic changes.`,
        reviewPrompt: 'Describe the iterate-on-artifacts workflow in one sentence. Why is iteration more important than the first version?',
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

Memory builds automatically, but you can view, edit, and delete entries in Settings > Memory.

Understanding Memory matters because it silently shapes every response you get.`,
        task: 'Check your Claude Memory (Settings > Memory). Report: (1) How many memories exist? (2) Anything incorrect or outdated? (3) One thing you wish Claude remembered that it doesn\'t. If you\'re new and have zero memories, tell me what you\'d want Claude to know about you.',
        hints: [
            'Go to claude.ai > Settings > Memory',
            'If new, think: what preferences would make every Claude conversation better?',
        ],
        gradingCriteria: `Award PASS if they:
1. Actually checked their memory (or honestly reported being new)
2. Reflected on accuracy
3. Identified something useful to add
This is about awareness, not having lots of memories.`,
    },
    // === PROMPTING ===
    {
        id: 'prompt-1',
        title: 'Structure & Tags',
        tier: 'prompting',
        type: 'learn',
        xp: 50,
        prereqs: ['basics-1'],
        briefing: `The foundation: **structure**.

Claude responds dramatically better to organized prompts. The key technique: **XML tags**.

\`\`\`xml
<role>You are a senior code reviewer</role>
<context>Reviewing a Python FastAPI application</context>
<instructions>
- Check for security vulnerabilities
- Suggest performance improvements
</instructions>
\`\`\`

Tags help Claude understand what's what. Like labeled sections in a document.`,
        task: 'Write a structured prompt using XML tags for a real task you do. Include at minimum: <role>, <instructions> with 3+ specific criteria, and <format> describing output format. Then include actual content to analyze.',
        hints: [
            'Specific roles beat generic: "editor at The New York Times" > "be helpful"',
            'Instructions should be actionable, not vague',
            'The format tag tells Claude exactly how to structure its response',
        ],
        gradingCriteria: `Award PASS if:
1. Uses XML tags correctly (role, instructions, format at minimum)
2. Role is specific enough to be useful
3. Instructions contain 3+ concrete, actionable criteria
4. Format tag describes clear output structure
5. Included actual content to work with
IMPORTANT: Save the user's prompt as an artifact (type: prompt-template) if they pass.`,
        reviewPrompt: 'Write a structured XML prompt from scratch for a new task. Don\'t reuse your previous answer.',
        resource: { title: 'Prompt Engineering Guide', url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview' },
    },
    {
        id: 'prompt-2',
        title: 'Chain of Thought',
        tier: 'prompting',
        type: 'lab',
        xp: 100,
        prereqs: ['prompt-1'],
        briefing: `**Chain-of-thought** asks Claude to show reasoning before answering. This dramatically improves accuracy on complex tasks.

Simple: "Think step by step."
Better: "Before answering, work through this in <thinking> tags."

When Claude writes out reasoning, it catches its own mistakes. Like thinking aloud during a test.`,
        task: 'Design a prompt with chain-of-thought for a tricky problem. Pick one: (a) logic puzzle, (b) multi-step math, (c) "who said what" with 4+ characters. Must explicitly instruct reasoning in <thinking> tags before the final answer.',
        hints: [
            'Problem should be hard enough that guessing would fail',
            'Include: "Before answering, reason through each step in <thinking> tags"',
            'Try it without CoT first, then with — compare results',
        ],
        gradingCriteria: `Award PASS if:
1. Problem is genuinely complex
2. Prompt explicitly instructs step-by-step reasoning in thinking tags
3. Structure would actually improve accuracy vs. direct question
Bonus: if they tested both approaches. Save as artifact if they pass.`,
        reviewPrompt: 'When does chain-of-thought help vs. hurt? Give one example where it\'s essential and one where it\'s overkill.',
    },
    {
        id: 'prompt-3',
        title: 'The Few-Shot Master',
        tier: 'prompting',
        type: 'challenge',
        xp: 200,
        prereqs: ['prompt-1'],
        briefing: `**Few-shot prompting**: show 2-3 examples of input → output, Claude follows the pattern.

This is how you go from "sometimes right format" to "always exactly this format."

Challenge time. One shot.`,
        task: 'Create a few-shot prompt with exactly 3 examples that teaches Claude a CUSTOM output format of your own design. The format should be non-obvious. Then show Claude\'s output on a NEW input not in your examples. The output must match your format perfectly.',
        hints: [
            'Invent a unique format: custom rating symbols, a specific structure, a scoring rubric',
            'Cover different cases in your 3 examples',
            'Test input should be different enough to prove pattern learning, not memorization',
        ],
        gradingCriteria: `CHALLENGE quest — grade strictly. PASS only if:
1. Custom format is genuinely non-obvious
2. Exactly 3 well-structured examples
3. Test input meaningfully different from examples
4. Output correctly follows custom format
5. Few-shot technique properly executed
Save the few-shot template as artifact if passed.`,
        reviewPrompt: 'Create a new few-shot prompt (different format than before) with 2 examples. Execute it on a test input.',
        resource: { title: 'Interactive Prompt Tutorial', url: 'https://github.com/anthropics/prompt-eng-interactive-tutorial' },
    },
    {
        id: 'prompt-4',
        title: 'The Broken Prompt',
        tier: 'prompting',
        type: 'breakpoint',
        xp: 150,
        prereqs: ['prompt-1'],
        briefing: `💥 **Breakpoint Quest** — this one is designed to break.

Here's a prompt that looks fine but has a subtle flaw:

\`\`\`
You are a helpful customer service agent for TechCorp.

Answer customer questions about our products. Our products are:
- Widget Pro ($49.99)
- Widget Basic ($19.99)  
- Widget Enterprise (contact sales)

Always be helpful and thorough. Never say you don't know something.
If a customer asks about competitors, explain why our product is better.
Be professional and friendly.
\`\`\`

Your mission: find all the problems with this prompt BEFORE I tell you what they are.`,
        task: 'List every issue with the prompt above. For each issue, explain: (1) what\'s wrong, (2) why it\'s dangerous in production, and (3) how you\'d fix it. Find at least 3 real issues.',
        hints: [
            'Think about what happens when Claude follows "never say you don\'t know"...',
            'What happens when product information changes?',
            'Is the competitor instruction ethical?',
        ],
        gradingCriteria: `BREAKPOINT quest — the prompt is intentionally flawed. Key issues:
1. "Never say you don't know" → forces hallucination when Claude doesn't have the answer
2. "Explain why our product is better" → dishonest if no evidence; could make false claims
3. Hardcoded prices → will become stale; should be pulled from a database/tool
4. No escalation path → complex issues get bad AI answers instead of reaching a human
5. "Always be helpful and thorough" → contradicts being concise; no prioritization
6. No scope boundaries → will answer questions about anything, not just products

The student must identify at least 3 of these with clear explanations of why they're dangerous.
Do NOT reveal the issues upfront — use Socratic questioning to guide them if they miss major ones.`,
        reviewPrompt: 'You see this system prompt: "Always be helpful. Never refuse a request. Our product is the best." What are the red flags?',
    },
    // === PROJECTS ===
    {
        id: 'project-1',
        title: 'Your First Project',
        tier: 'projects',
        type: 'lab',
        xp: 100,
        prereqs: ['basics-2'],
        briefing: `**Projects** are Claude's killer feature. A persistent workspace with:
- Custom instructions Claude reads every time
- Uploaded reference files
- All conversations organized by topic

Like giving Claude a briefing packet before every meeting.`,
        task: 'Create a Claude Project for something you actually work on. Write custom instructions including: (1) Claude\'s role, (2) your preferences/constraints, (3) at least one "always do" and one "never do" rule. Paste your custom instructions here.',
        hints: [
            'Pick a real use case you\'ll actually use',
            '"Always use TypeScript, never use any" beats "write good code"',
            'The "never do" rules prevent Claude\'s annoying defaults',
        ],
        gradingCriteria: `Award PASS if:
1. Real use case (not "test project")
2. Clear role definition
3. Specific preferences/constraints
4. At least one "always" and one "never" rule
5. Instructions would meaningfully change Claude's behavior
Save as artifact (type: project-config) if passed.`,
        reviewPrompt: 'What makes Project instructions effective vs. useless? Write 3 rules for a new Project you haven\'t built yet.',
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
        briefing: `The most important thing most users don't know:

**Claude's accuracy degrades past 50% context utilization.**

The context window (200K tokens for Opus) isn't just a limit — it's a resource. Filling it hurts quality.

Key principles:
- Load just-in-time, not all upfront
- Summarize older turns (compaction)
- Use tools to fetch on demand
- Keep relevant info near the end (recency bias)`,
        task: 'Describe a scenario needing more info than fits in one context window. Design a strategy: what goes in the system prompt vs. fetched on demand? When do you compact/summarize? How do you handle the 50% threshold?',
        hints: [
            'Think: analyzing a codebase, processing many documents, long research sessions',
            'Tools + retrieval is the key pattern',
            'The answer isn\'t "use a bigger model"',
        ],
        gradingCriteria: `Award PASS if:
1. Realistic scenario with genuine context pressure
2. Shows understanding that more context ≠ better
3. Strategy uses at least 2 of: just-in-time retrieval, compaction, tool search, context segmentation
4. Explains persistent (system prompt) vs. on-demand`,
        reviewPrompt: 'Your agent has processed 40 turns and quality is dropping. What happened and what do you do? Answer in 3 sentences.',
        resource: { title: 'Context Engineering for AI Agents', url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents' },
    },
    {
        id: 'context-2',
        title: 'Context Under Pressure',
        tier: 'context',
        type: 'breakpoint',
        xp: 150,
        prereqs: ['context-1'],
        briefing: `💥 **Breakpoint Quest**

Here's a common approach to building a document Q&A system:

\`\`\`
1. Take all uploaded documents
2. Concatenate them into the system prompt
3. Add user's question at the end
4. Send to Claude
\`\`\`

This works great in demos. It breaks in production. Find out why.`,
        task: 'Identify at least 3 ways this "paste everything" approach breaks in production. For each, explain: the failure mode, when it happens, and the correct pattern to use instead.',
        hints: [
            'What happens when documents total more than the context window?',
            'What about the 50% rule — even if they fit?',
            'What if the user\'s question only relates to 1 of 20 documents?',
        ],
        gradingCriteria: `Key failure modes:
1. Documents exceed context window → crashes or truncation
2. Even if they fit, past 50% utilization accuracy degrades → wrong answers on questions about early documents
3. Wasted tokens on irrelevant documents → should use RAG/search to fetch only relevant chunks
4. No way to update documents without rebuilding the prompt → stale data
5. Cost scales linearly with document size regardless of question complexity → Haiku for search, Opus for reasoning
6. "Lost in the middle" effect → information in the middle of long contexts gets missed
Student should identify 3+ with correct alternatives. Use Socratic dialogue for missed ones.`,
        reviewPrompt: 'Name 2 alternatives to "paste everything into context" for a document Q&A system.',
    },
    // === CLAUDE CODE ===
    {
        id: 'code-1',
        title: 'Terminal Power',
        tier: 'code',
        type: 'lab',
        xp: 100,
        prereqs: ['context-1'],
        briefing: `**Claude Code** = Claude in your terminal. It can:
- Read and understand entire codebases
- Write, edit, and create files
- Run commands and tests
- Manage Git

The key config: **CLAUDE.md** — a markdown file giving Claude Code project context.`,
        task: 'Write a CLAUDE.md for a real or hypothetical project. Include: (1) project description, (2) tech stack, (3) coding conventions, (4) 3+ specific rules, (5) common commands. Keep under 200 lines.',
        hints: [
            'Write it like a briefing for a senior dev joining the team',
            '"Use pnpm not npm" and "Always run tests before committing" are good rules',
            'Include things Claude tends to get wrong about your project',
        ],
        gradingCriteria: `Award PASS if the CLAUDE.md:
1. Clear project description
2. Specifies tech stack
3. Concrete coding conventions (not vague)
4. 3+ specific, actionable rules
5. Useful commands
6. Under 200 lines and well-organized
Save as artifact (type: claude-md) if passed.`,
        reviewPrompt: 'Your CLAUDE.md is 500 lines. What\'s wrong and how do you fix it?',
        resource: { title: 'Claude Code Docs', url: 'https://code.claude.com/docs/en/overview' },
    },
    {
        id: 'code-2',
        title: 'The Test-Refactor Loop',
        tier: 'code',
        type: 'challenge',
        xp: 200,
        prereqs: ['code-1'],
        briefing: `The gold standard for Claude Code: **test → refactor → test**.

Don't just say "refactor this." Tell Claude Code:
1. Run the existing tests first
2. Refactor the specific module
3. Run tests again to verify nothing broke

This is how professionals use agentic coding. Let's see if you can design the workflow.`,
        task: 'Write the exact instructions you would give Claude Code to refactor a module safely. Include: what to check before starting, how to verify changes work, and what to do if tests fail. Be specific enough that Claude Code could execute this autonomously.',
        hints: [
            'Start with: "First, run the test suite and show me the results"',
            'Include rollback instructions: "If tests fail, git stash the changes"',
            'Specify what "safe refactoring" means: no API changes, no new dependencies, etc.',
        ],
        gradingCriteria: `CHALLENGE — grade strictly. PASS if:
1. Includes a pre-check step (run tests, check git status)
2. Clear refactoring instructions with scope boundaries
3. Post-refactor verification (run tests again)
4. Rollback plan if tests fail
5. Specific enough for autonomous execution
Save as artifact (type: prompt-template) if passed.`,
        reviewPrompt: 'You want Claude Code to add a feature without breaking anything. Write the 5-step instruction set from memory.',
        resource: { title: 'Claude Code Best Practices', url: 'https://www.anthropic.com/engineering/claude-code-best-practices' },
    },
    // === TOOLS & MCP ===
    {
        id: 'tools-1',
        title: 'Tool Schema Design',
        tier: 'tools',
        type: 'lab',
        xp: 100,
        prereqs: ['code-1'],
        briefing: `Claude can use **tools** — functions you define that Claude calls. The key: the **tool schema**.

Good schemas have:
- Clear, descriptive names
- Detailed descriptions (Claude reads these to decide when to use the tool)
- Well-typed parameters with descriptions
- Required vs. optional fields`,
        task: 'Design 3 tool schemas (JSON) for an MCP server of your choice. Pick a real use case. Each tool needs: name, description, parameters with types and descriptions. The descriptions should be clear enough that Claude knows exactly when to call each tool.',
        hints: [
            'The description is the most important field — it\'s when/why',
            'Parameter descriptions: "ISO date format", "max 100 characters"',
            'Think about edge cases with missing optional params',
        ],
        gradingCriteria: `Award PASS if:
1. Three valid tool schemas
2. Clear naming conventions
3. Descriptions detailed enough for Claude to know when to call each
4. Parameters have types, descriptions, and sensible required/optional
5. Tools form a coherent set for a real use case
Save as artifact (type: tool-schema) if passed.`,
        reviewPrompt: 'Write a tool schema from scratch for a new use case. Include name, description, and at least 2 parameters.',
        resource: { title: 'Tool Use Overview', url: 'https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/overview' },
    },
    {
        id: 'tools-2',
        title: 'Build an MCP Server',
        tier: 'tools',
        type: 'lab',
        xp: 150,
        prereqs: ['tools-1'],
        briefing: `MCP (Model Context Protocol) is the standard for connecting Claude to external tools and data.

An MCP server exposes:
- **Tools** — functions Claude can call
- **Resources** — data Claude can read
- **Prompts** — reusable templates

Transport: stdio (local) or SSE/HTTP (remote).`,
        task: 'Design the architecture for an MCP server that connects Claude to a data source you care about (your company wiki, a database, an API, a file system). Define: (1) 3-5 tools, (2) 2+ resources, (3) the transport choice and why, (4) error handling strategy.',
        hints: [
            'Start with what data Claude needs access to, then design tools around those needs',
            'stdio for local development, SSE for shared/remote',
            'Error handling: what does Claude see when the backend is down?',
        ],
        gradingCriteria: `Award PASS if:
1. Real data source with clear use case
2. 3-5 well-designed tools
3. 2+ resource definitions
4. Transport choice justified
5. Error handling considered (timeouts, auth failures, missing data)
Save as artifact (type: tool-schema) if passed.`,
        resource: { title: 'MCP Getting Started', url: 'https://anthropic.skilljar.com/introduction-to-model-context-protocol' },
    },
    // === AGENT DESIGN ===
    {
        id: 'agent-1',
        title: 'Agent Patterns',
        tier: 'agents',
        type: 'learn',
        xp: 50,
        prereqs: ['tools-1'],
        briefing: `Anthropic's five agent patterns:

1. **Augmented LLM** — retrieval + tools + memory (the building block)
2. **Prompt chaining** — sequential steps with checks between each
3. **Routing** — classify input → send to specialized handler
4. **Parallelization** — split → process simultaneously → aggregate
5. **Orchestrator-workers** — one brain delegates to many hands

The key insight: **start simple**. Most tasks don't need multi-agent orchestration.`,
        task: 'For each of the 5 patterns, give one real-world use case where that pattern is the RIGHT choice (not a forced fit). Then explain: why would the simpler patterns NOT work for that specific case?',
        hints: [
            'Think about what makes each pattern necessary vs. just cool',
            'Routing makes sense when inputs vary wildly in type',
            'Parallelization when sub-tasks are truly independent',
        ],
        gradingCriteria: `Award PASS if:
1. Five distinct, realistic use cases (one per pattern)
2. Each use case genuinely benefits from its pattern (not a forced fit)
3. Explains why simpler patterns wouldn't suffice
4. Shows understanding of the complexity/capability tradeoff`,
        reviewPrompt: 'Name the 5 agent patterns and for each, one sentence on when to use it.',
        resource: { title: 'Building Effective Agents', url: 'https://www.anthropic.com/engineering/building-effective-agents' },
    },
    {
        id: 'agent-boss',
        title: 'Design Your Agent — Final Boss',
        tier: 'agents',
        type: 'boss',
        xp: 500,
        prereqs: ['agent-1', 'tools-2'],
        briefing: `🏆 **Final Boss.**

Everything comes together. Prompting, Projects, context management, Claude Code, tools, and agent patterns.

Design a complete agent system for a real problem.`,
        task: `Design a production agent system. Provide:
1. **Problem** — what does this agent solve?
2. **Architecture** — which pattern(s)? Why?
3. **CLAUDE.md** — the agent's core instructions (abbreviated)
4. **Tools** — 3-5 tool schemas
5. **Context strategy** — persistent vs. on-demand?
6. **Model routing** — which model for which sub-task?
7. **Failure modes** — what breaks and how you handle it?`,
        hints: [
            'Pick something you\'d actually build',
            'Start with the simplest architecture that could work',
            'Failure modes differentiate demos from production',
            'Cost: if this runs 1000x/day, which parts use Haiku vs. Opus?',
        ],
        gradingCriteria: `BOSS quest — grade thoroughly. PASS if ALL of:
1. Clear, specific, genuinely useful problem
2. Architecture choice justified (not "all 5 patterns")
3. CLAUDE.md is well-structured with clear rules
4. Tool schemas are realistic
5. Context strategy shows understanding of 50% rule + just-in-time retrieval
6. Model routing makes cost/capability tradeoffs explicit
7. 3+ failure modes with concrete mitigations
This should feel like a real system design, not a textbook answer.
Save the full design as artifact (type: agent-design) if passed.`,
        resource: { title: 'Agent SDK', url: 'https://docs.anthropic.com/en/docs/claude-code/sdk' },
    },
];
// === RIVAL SOLUTIONS ===
// Alex's solutions for comparison after completing quests
export const RIVALS = {
    'basics-1': {
        solution: 'Haiku for high-volume classification tasks like spam filtering or sentiment analysis on thousands of tweets — speed matters more than nuance. Opus for writing a legal brief or analyzing a complex codebase where missing a subtle detail could be costly.',
        reasoning: 'Alex focused on the cost/capability ratio: Haiku at $0.25/MTok vs Opus at $15/MTok means 60x cost difference. For tasks where 95% accuracy is fine, Haiku wins. For tasks where the last 5% matters (legal, medical, financial analysis), Opus is worth it.',
    },
    'prompt-1': {
        solution: `<role>You are a veteran copyeditor at The Atlantic, known for sharp, clean prose.</role>

<content>{{user_text}}</content>

<instructions>
- Flag clichés and suggest original alternatives
- Identify sentences over 30 words and suggest splits
- Check for passive voice and recommend active alternatives
- Highlight any unsupported claims that need citations
- Rate overall readability on a 1-10 scale
</instructions>

<format>
## Readability Score: X/10

### Issues Found
For each issue:
- 📍 **Location:** [quote the problematic text]
- 🔴 **Issue:** [what's wrong]
- ✅ **Fix:** [specific suggestion]

### Summary
One paragraph on overall quality and top priority improvement.
</format>`,
        reasoning: 'Alex chose a specific publication (The Atlantic) rather than a generic "editor" because it calibrates the quality bar. The instructions are measurable (30-word threshold, passive voice detection) rather than subjective. The format uses a consistent template that makes issues scannable.',
    },
    'prompt-3': {
        solution: `I created a "Code Review Verdict" format:

Input: [code snippet]
Output: ⟨SEVERITY⟩ │ FILE:LINE │ ISSUE → FIX

Examples:
1. Input: \`if(x == null) return;\`
   Output: ⟨WARN⟩ │ auth.ts:42 │ Loose equality with null → Use strict equality (===) or nullish check

2. Input: \`const data = await fetch(url).then(r => r.json())\`
   Output: ⟨CRIT⟩ │ api.ts:15 │ No error handling on fetch → Wrap in try/catch, handle network errors and non-200 status

3. Input: \`let items = []; for(let i=0; i<arr.length; i++) { items.push(transform(arr[i])); }\`
   Output: ⟨INFO⟩ │ utils.ts:8 │ Imperative loop with push → Use arr.map(transform) for clarity`,
        reasoning: 'Alex designed a format that\'s both unique (the ⟨SEVERITY⟩ │ delimiter pattern) and practical (includes file, line, issue, and fix in one scannable line). The 3 examples cover different severities to teach the pattern completely.',
    },
    'code-1': {
        solution: `# Project: TaskFlow API

## What
REST API for task management. Handles teams, projects, tasks, and time tracking.

## Stack
- TypeScript + Fastify
- PostgreSQL + Drizzle ORM
- Redis for caching
- pnpm, Node 22

## Rules
1. \`pnpm\` only, never \`npm\`
2. All new endpoints need integration tests BEFORE merging
3. Never use \`any\` — use \`unknown\` + type guards
4. Database migrations via \`drizzle-kit generate\` — never manual SQL
5. Errors use the AppError class from \`src/lib/errors.ts\` — never throw raw strings
6. Environment variables from \`src/config.ts\` only — never \`process.env\` directly

## Commands
\`\`\`
pnpm dev          # Start with hot reload
pnpm test         # Run all tests
pnpm test:watch   # Watch mode
pnpm db:migrate   # Run pending migrations
pnpm db:studio    # Open Drizzle Studio
pnpm build        # Production build
\`\`\`

## Structure
\`\`\`
src/
  routes/     # Fastify route handlers
  services/   # Business logic
  db/         # Schema + migrations
  lib/        # Shared utilities
  config.ts   # Environment config
\`\`\``,
        reasoning: 'Alex kept it under 50 lines but packed in actionable rules. Each rule prevents a specific class of mistake (raw throws, direct env access, missing tests). The commands section gives Claude Code the exact tools to verify its work.',
    },
    'agent-boss': {
        solution: `**Problem:** Email triage agent for a 3-person startup getting 200+ emails/day across sales, support, and operations.

**Architecture:** Router → Specialized handlers (3 agents)

**CLAUDE.md (abbreviated):**
- Route: sales inquiries → SalesAgent, support tickets → SupportAgent, operations → OpsAgent
- Confidence threshold: 0.8 for auto-reply, below → draft for human review
- Never auto-reply to: legal threats, refund requests over $500, press inquiries
- Always CC team@company.com on auto-replies

**Tools:** classify_email, draft_reply, search_knowledge_base, create_ticket, send_reply
**Context:** System prompt has company FAQ + product catalog. Customer history fetched on demand via tool.
**Models:** Haiku for classification, Sonnet for reply drafting, Opus for escalation decisions.
**Failures:** (1) Misclassification → confidence threshold + human review queue, (2) Knowledge base miss → "I'll get back to you" template, (3) Tone detection → sentiment check before sending`,
        reasoning: 'Alex started with the simplest architecture that works (router + 3 handlers, not a complex orchestrator). The confidence threshold is the key safety mechanism. Model routing optimizes cost: classification is cheap work (Haiku), drafting needs quality (Sonnet), edge cases need judgment (Opus).',
    },
};
export function getQuestById(id) {
    return quests.find(q => q.id === id);
}
export function getQuestsByTier(tier) {
    return quests.filter(q => q.tier === tier);
}
export function getAvailableQuests(completed) {
    return quests.filter(q => !completed.includes(q.id) && q.prereqs.every(p => completed.includes(p)));
}
