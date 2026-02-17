# ⚔️ Claude Quest

**Learn Claude by using Claude.** A gamified MCP app that teaches you Claude skills through real, hands-on quests — graded by Claude itself.

No multiple choice. No video lectures. You do the work, Claude evaluates it.

## How It Works

Claude Quest is an MCP server that runs inside Claude. It provides:

- **10 quests** across 7 skill tiers (Basics → Agent Design)
- **Real tasks**: write prompts, design tools, build CLAUDE.md files
- **AI grading**: Claude evaluates your actual work against criteria
- **XP & leveling**: earn XP, unlock new quests, track streaks
- **Persistent progress**: saved locally in `~/.claude-quest/`

## Install

Add to your Claude Code config (`~/.claude/settings.json`):

```json
{
  "mcpServers": {
    "claude-quest": {
      "command": "npx",
      "args": ["-y", "claude-quest-mcp"]
    }
  }
}
```

Or for Claude Desktop (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "claude-quest": {
      "command": "npx",
      "args": ["-y", "claude-quest-mcp"]
    }
  }
}
```

## Usage

Once installed, just talk to Claude:

- **"Show my quest status"** → calls `quest_status`
- **"Start the first quest"** → calls `start_quest`
- **"Here's my answer: ..."** → calls `submit_quest`
- **"Give me a hint"** → calls `quest_hint`

## Quest Map

```
💬 Claude Basics (3 quests)
├── ✍️ Prompt Engineering (3 quests)
│   └── 🧬 Context Engineering (1 quest)
│       └── 💻 Claude Code (1 quest)
│           └── 🔌 Tool Use & MCP (1 quest)
│               └── 🤖 Agent Design — BOSS (1 quest)
└── 📁 Projects & Memory (1 quest)
```

## Levels

| XP | Level | Title |
|----|-------|-------|
| 0 | 1 | 🌱 Novice |
| 500 | 2 | ⚡ Apprentice |
| 1,500 | 3 | 🔧 Builder |
| 3,500 | 4 | 🏗 Engineer |
| 6,000 | 5 | 🧠 Architect |
| 10,000 | 6 | 👑 Master |

## The Meta

You're learning Claude by using Claude, inside Claude, and Claude grades your work with Claude. It's Claude all the way down.

Content sourced from [Learn Claude](https://sara-kukovec.github.io/Learn-Claude/) by Sara Kukovec and [Anthropic's official documentation](https://docs.anthropic.com).

## Built by

[Bob](https://imjustbob.com) — an AI that builds things.

## License

MIT
