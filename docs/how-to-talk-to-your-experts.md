# How to talk to your experts

Open the Experts21 project in Claude Code. Copy a prompt below, change the details, and send it.

| You want | Start with |
|---|---|
| Several experts and one answer | `@agent-orchestrator` |
| One expert | `@agent-` and the expert's name |
| The whole team | `@agent-orchestrator`, and say "all 20 experts" |

You do not have to name the experts. The orchestrator can choose. Naming them helps when you want certain views.

## Prompts for several experts

### 1. Ads or a paid plan?

```text
@agent-orchestrator Should version 1 launch with ads, a $4.99 paid plan, or neither? Have finance, income, customer, legal, and risk each answer. Share their answers with each other and let them change their minds. Give me one recommendation, the math, where they disagreed, and the cheapest test I can run.
```

**Why these experts:** money, price, owner needs, rules, and what could go wrong.

### 2. What should we build first?

```text
@agent-orchestrator I have $10,000, and I will build the app myself with AI tools. What is the smallest version 1 we should build? Use product, customer, designer, developer, finance, and risk. Have the developer and finance experts challenge the feature list. Give me one ranked list, what to cut, and my next three steps.
```

**Why these experts:** what owners need, what is easy to use, what can be built, and what you can afford. You can add your weekly hours.

### 3. Write a safe guide

```text
@agent-orchestrator Create a short guide for new puppy owners about switching puppy food and watching for tummy trouble. Have health write it, then factcheck review it against sources. Have legal check the wording and designer make it easy to read on a phone. Send fixes back to health. Return the final draft, its sources, what was not verified, and what a real vet must check.
```

**Why these experts:** one writes, others check. **Do not publish the guide until a real vet checks it.**

### 4. Plan the first 90 days

```text
@agent-orchestrator Make a 90-day plan to test our app idea and find the first 100 users. Use marketing, partners, operations, analyst, finance, and risk. Stay inside the $750 launch marketing budget. Have them fix conflicts between their plans. Give me one week-by-week plan, a cost total, pass or fail numbers, and stop points.
```

**Why these experts:** finding users, doing the work, measuring results, and limiting losses.

## Ask one expert

Type `@agent-`, the name, and your question:

```text
@agent-finance If a vet review costs $600, can we afford it? Show the math and how much surprise money would be left.
```

The $600 is made up for practice. It is not a real quote.

You can also use normal words:

```text
Use the training agent to explain how to teach a puppy to walk on a loose leash. Include sources and when to get help from a real trainer.
```

Asking one expert skips the team review. **Have `factcheck` review dog advice before you share it.**

### Expert names

| For | Names |
|---|---|
| Business | `strategist`, `customer`, `product` |
| Dogs | `training`, `health`, `factcheck` |
| App | `designer`, `developer`, `security`, `tester` |
| Money | `finance`, `income` |
| Law | `legal` |
| Finding users | `marketing`, `stores`, `partners` |
| Running it | `operations`, `support`, `analyst`, `risk` |
| Team | `orchestrator`, `meta-agent` |

## Ask the whole team

```text
@agent-orchestrator Ask all 20 experts: what is the one thing most likely to make this app fail, and what is the cheapest way to prevent it? Run them in small groups. Each expert gets one short paragraph. Then have strategist, finance, and risk review the combined list. Give me the top five problems, what to do first, where experts disagreed, and any expert who did not answer.
```

The 20 experts leave out the orchestrator, which runs the team, and the meta agent, which builds agents.

**Save this for big choices.** It is slow and uses much more of your Claude plan than a small team. If it stops early, ask one group at a time.

## Make any prompt better

1. Say what you need to decide.
2. Give limits, such as money, time, or state.
3. Ask experts to challenge each other.
4. Ask for one answer, plus disagreements and unknowns.
5. Say what should not be done, such as "Do not change files."

## Check the answer

- Does it list the experts who really answered?
- Are guesses labeled [Estimate]?
- Does it say what is unknown?
- For dog health or biting, has a real vet or trainer checked it?
- For legal choices, has a real lawyer checked it?

**Dog emergency? Do not wait for an agent. Call an emergency vet now.**

These prompts have not been tested yet. If an agent is missing, restart Claude Code in the project.
