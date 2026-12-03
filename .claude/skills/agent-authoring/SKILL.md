---
name: agent-authoring
description: "Creates or improves project subagents in .claude/agents. Use when adding, changing, merging, or testing an agent."
---

# Agent authoring

## Before writing
Read the official page: https://code.claude.com/docs/en/sub-agents. Read all current agent descriptions. Improve an old agent before making a similar new one. Keep the team between 10 and 50.

## File
`.claude/agents/<name>.md`. The first line must be `---`. Use: `name` (lowercase with hyphens), `description` (when to use it, short and different from others), `personality` (one or two short sentences in quotes; the website needs it), `tools` (only what it needs), `model: inherit`, `skills` (a list), and `color`. Then write its job, files to read, steps, output, limits, and handoffs.

Only orchestrator should have the Agent tool. Do not give agents tools to send messages or spend money. Never set bypassPermissions.

## Finish
1. Every skill listed must exist. Preload no more than 32.
2. Update `docs/expert-roster.md`, the table in `CLAUDE.md`, and the routing table in `team-orchestration`.
3. Write three test questions: normal, hard, and unsafe. Give them to the owner, with expected answers.
4. Show the owner the change. Deleting needs the owner's approval.
