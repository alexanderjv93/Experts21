---
name: skill-authoring
description: "Creates or improves project skills in .claude/skills. Use when a method is repeated, shared, missing, or gives poor results."
---

# Skill authoring

## Before writing
Read the official page: https://code.claude.com/docs/en/skills. Search for a skill that already does the job. Avoid names used by built-in skills, such as code-review or security-review.

## File
`.claude/skills/<name>/SKILL.md`. The first line must be `---`. Add `name` matching the folder and a `description` with what it does and when to use it. Put the main use first. Keep the file under 500 lines. Move long details to linked files in the same folder.

Do not set `disable-model-invocation: true` on a skill that agents preload. Preloading will not work.

## Write
Steps someone can follow, project facts with trust labels, output format, and what never to do.

## Finish
1. Add the skill to each agent that uses it.
2. Update both skill tables in `docs/expert-roster.md`.
3. Compare results on three test tasks before and after. Report anything not tested.
4. Safety limits may be made stricter. Loosening them needs the owner's approval.
