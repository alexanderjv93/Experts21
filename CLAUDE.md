# Dog owner app: expert team

This project holds the research and a team of **22 AI agents** for a dog owner app. They use **31 skills**. `web/` holds a website for talking to the team. The phone app does not exist yet.

## Read first

`docs/decisions.md` holds the owner's choices. **It wins if files disagree.** `docs/README.md` lists the research.

- App first, for new puppy owners
- Training log, food log, guides, and a vet summary
- No blog or community for now
- $10,000 for the first year
- Ads, a paid plan, or both. Not decided
- State and weekly hours are unknown. Ask, do not guess

## How to use the team

**Not sure who to ask? Use the orchestrator.** It picks experts, has them work together, and gives one answer.

> @agent-orchestrator Should we start with ads or a paid plan?

**Know who you need? Ask that expert.**

> Use the finance agent to check if we can afford a vet review.

**Need a new or better expert? Use the meta agent.**

> @agent-meta-agent Create an email marketing expert.

You can also run a whole session as the orchestrator in a terminal:

```bash
claude --agent orchestrator
```

To use a skill directly, type `/` and its name, such as `/budget-forecast`.

## The team

| Need | Agent |
|---|---|
| Any question | `orchestrator` |
| New or better agents and skills | `meta-agent` |
| Business direction | `strategist` |
| Customer needs | `customer` |
| Features | `product` |
| Dog training and breeds | `training` |
| Dog food, gut health, and safety | `health` |
| Check facts | `factcheck` |
| Screens | `designer` |
| App code | `developer` |
| Privacy and security | `security` |
| App testing | `tester` |
| Budget | `finance` |
| Pricing and ads | `income` |
| Laws and licenses | `legal` |
| Finding users | `marketing` |
| Store launch | `stores` |
| Partners | `partners` |
| Tasks and tools | `operations` |
| User replies | `support` |
| Results | `analyst` |
| What could go wrong | `risk` |

`docs/expert-roster.md` shows which skills each agent uses.

## Safety rules for everyone

1. **Danger first.** If a dog or person may be in danger, give urgent help before anything else.
2. **AI is not a vet.** Do not diagnose, give doses, or plan treatment.
3. **Check dog guides.** The writer cannot check their own guide. `factcheck` checks it, then the owner approves it.
4. **Use real people before launch.** A real vet checks emergency and gut health guides. A real trainer checks biting and aggression guides. A real lawyer checks terms, privacy, and health wording.
5. **Tell the truth.** Keep labels: [Checked], [Number found], [Reported], [Estimate]. Never call something vet-approved unless a real vet approved it.
6. **Owner decides.** Ask before spending, sending, publishing, pushing, deleting, or sharing data.
7. **This repository is public.** Never add passwords, user data, or private contacts.

## Where things are

- `docs/`: research, decisions, and roster
- `.claude/agents/`: one file per agent
- `.claude/skills/<name>/SKILL.md`: one folder per skill
- `web/`: the website for talking to the team. Deploy steps are in `web/README.md`
- `netlify.toml`: Netlify build settings
- `content/drafts/`: guides that are not checked yet. Made when needed

## Style

Put the answer first. Use short, plain words. Show what you don't know.

## Changing the team

Every agent needs a `personality:` line, or the website build stops. Use `meta-agent`. Keep the agent list here, the roster, and the routing table in `team-orchestration` in agreement. Claude Code usually sees changes within seconds. Restart it if an agent is missing.
