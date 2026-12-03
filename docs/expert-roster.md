# Expert roster

Date: December 2, 2026. This lists the expert agents for the dog owner app: **22 agents** and **31 skills**.

## The plan these experts support

- A phone app first, with a training log, a food log, and guides
- First customers: new puppy owners
- No community blog for now, so no community agent yet
- Ads, a paid version, or both. Not decided yet
- The owner makes the final choices

All choices are in [decisions.md](decisions.md). If files disagree, follow that one.

## Important limits

Two agents cover dog training and dog health, and a third checks their work. They are AI tools, **not licensed vets or certified trainers.**

- They give general education. They never diagnose a dog or give doses.
- Never call a guide "vet-approved" unless a real vet approved it.
- **A real vet should check emergency and gut health guides before launch.**
- A real trainer should check guides on biting and aggression before launch.
- A real lawyer should check terms, privacy, and health wording.

## The agents

All of these are built in `.claude/agents/`. Use the ones marked **First** to begin.

| # | Agent | Area | Start | One-line job description |
|---:|---|---|---|---|
| 1 | **Business Strategist** (`strategist`) | Business | First | Decide what the business should do next, and when to stop. |
| 2 | **Customer Researcher** (`customer`) | Business | First | Plan interviews with dog owners and explain what their answers show. |
| 3 | **Product Manager** (`product`) | Business | First | Choose what goes into each app version and what waits. |
| 4 | **Dog Training Expert** (`training`) | Dog knowledge | First | Write reward-based training guides and explain breed habits without stereotypes. |
| 5 | **Dog Health and Gut Expert** (`health`) | Dog knowledge | First | Write general food, gut health, and safety guides that send owners to a vet for danger signs. |
| 6 | **Content Fact Checker** (`factcheck`) | Dog knowledge | First | Check every guide against its sources and block any claim without proof. |
| 7 | **App Designer** (`designer`) | Technical | Later | Design simple screens that make daily logging fast. |
| 8 | **App Developer** (`developer`) | Technical | Later | Build and fix the iPhone and Android app. |
| 9 | **Privacy and Security Engineer** (`security`) | Technical | Later | Protect user data and build export and delete tools. |
| 10 | **App Tester** (`tester`) | Technical | Later | Plan tests and find bugs before users do. |
| 11 | **Finance Advisor** (`finance`) | Finance | First | Track the budget, forecast cash, and warn before money runs out. |
| 12 | **Pricing and Ads Expert** (`income`) | Finance | Later | Test the paid plan and ads, and find which earns more without hurting trust. |
| 13 | **Legal and Compliance Advisor** (`legal`) | Legal | First | List the licenses, laws, and contract points to take to a lawyer. |
| 14 | **Marketing Expert** (`marketing`) | Marketing | Later | Plan low-cost ways to find users and bring them back. |
| 15 | **App Store Launch Expert** (`stores`) | Marketing | Later | Write store pages, pass store review, and help people find the app. |
| 16 | **Partnerships Expert** (`partners`) | Marketing | Later | Plan outreach to shelters, vets, and trainers. |
| 17 | **Operations Manager** (`operations`) | Operations | Later | Keep tasks, deadlines, tools, and vendors on track. |
| 18 | **Customer Support Expert** (`support`) | Operations | Later | Draft helpful replies and turn complaints into fixes. |
| 19 | **Data Analyst** (`analyst`) | Operations | Later | Measure who logs, returns, and pays, and say what it means. |
| 20 | **Risk Reviewer** (`risk`) | Operations | First | Challenge the team's plans and find what could go wrong. |
| 21 | **Orchestrator** (`orchestrator`) | Team | First | Take any question, pick the experts, and return one combined answer. |
| 22 | **Meta Agent** (`meta-agent`) | Team | First | Create new agents and skills, and improve old ones. |

The short name in parentheses is the agent name. "Later" agents are built too. Use them when their work begins.

## Skills, and who uses each one

| # | Skill | What it does | Agents that use it |
|---:|---|---|---|
| 1 | `source-research` | Find good sources, read them, and cite them | Business Strategist, Customer Researcher, Dog Training Expert, Dog Health and Gut Expert, Content Fact Checker, Legal and Compliance Advisor, Marketing Expert, Risk Reviewer |
| 2 | `fact-checking` | Compare each claim with its source and label how sure we are | Dog Training Expert, Dog Health and Gut Expert, Content Fact Checker, Legal and Compliance Advisor, Finance Advisor, Risk Reviewer |
| 3 | `plain-writing` | Write so a busy dog owner understands on the first read | Dog Training Expert, Dog Health and Gut Expert, Content Fact Checker, App Designer, Marketing Expert, App Store Launch Expert, Partnerships Expert, Customer Support Expert, Legal and Compliance Advisor, Orchestrator, Meta Agent |
| 4 | `competitor-review` | Compare rival features, prices, and reviews | Business Strategist, Customer Researcher, Product Manager, Pricing and Ads Expert, App Store Launch Expert |
| 5 | `customer-interviews` | Write fair questions and find patterns in answers | Customer Researcher, Product Manager, App Designer |
| 6 | `feature-planning` | Turn needs into a short, ranked list of features | Business Strategist, Product Manager, App Designer, App Developer |
| 7 | `dog-training-methods` | Explain reward-based training steps for common problems | Dog Training Expert, Content Fact Checker |
| 8 | `breed-habits` | Describe breed tendencies without promises or bite predictions | Dog Training Expert, Content Fact Checker |
| 9 | `dog-nutrition-gut-health` | Explain food and gut health with evidence, and no diagnosis, dose, or treatment | Dog Health and Gut Expert, Content Fact Checker |
| 10 | `emergency-flags` | Spot danger signs and say to call a vet or poison line | Dog Training Expert, Dog Health and Gut Expert, Content Fact Checker, Product Manager, Customer Support Expert, App Tester, Orchestrator |
| 11 | `health-claim-limits` | Keep words general, and avoid cure claims or vet practice | Dog Health and Gut Expert, Content Fact Checker, Legal and Compliance Advisor, Marketing Expert, Pricing and Ads Expert, App Store Launch Expert, Customer Support Expert |
| 12 | `screen-design` | Make clear, easy screens that everyone can use | App Designer, Product Manager |
| 13 | `app-building` | Write, review, and release app code | App Developer, Privacy and Security Engineer, App Tester |
| 14 | `data-privacy` | Collect little data and let users export or delete it | Privacy and Security Engineer, Legal and Compliance Advisor, Product Manager, App Developer, Data Analyst, Customer Support Expert |
| 15 | `app-security-review` | Find weak spots in the app and fix them | Privacy and Security Engineer, App Developer, Risk Reviewer |
| 16 | `app-testing` | Plan tests, report bugs, and check fixes | App Tester, App Developer, App Designer |
| 17 | `budget-forecast` | Plan costs, cash, and break-even points | Finance Advisor, Business Strategist, Pricing and Ads Expert, Operations Manager |
| 18 | `pricing-tests` | Test prices and honest sign-up screens | Pricing and Ads Expert, Product Manager, Finance Advisor |
| 19 | `ad-income` | Choose ads, estimate income, and keep them away from urgent advice | Pricing and Ads Expert, Finance Advisor, Data Analyst |
| 20 | `legal-checklist` | List rules by state and questions for a lawyer | Legal and Compliance Advisor, Operations Manager, App Store Launch Expert, Risk Reviewer |
| 21 | `store-rules` | Follow Apple and Google rules and store page limits | App Store Launch Expert, App Developer, App Tester, Legal and Compliance Advisor, Pricing and Ads Expert |
| 22 | `growth-tests` | Run small marketing tests with a clear pass or fail | Marketing Expert, App Store Launch Expert, Data Analyst, Partnerships Expert |
| 23 | `partner-outreach` | Find fitting partners and draft messages for the owner to send | Partnerships Expert, Marketing Expert |
| 24 | `project-tracking` | Break work into tasks with owners and dates | Operations Manager, Product Manager, App Developer |
| 25 | `vendor-review` | Compare tools and contractors by price and quality | Operations Manager, Finance Advisor, Privacy and Security Engineer |
| 26 | `support-replies` | Answer users kindly and pass urgent cases to the owner | Customer Support Expert, Operations Manager |
| 27 | `use-data` | Set up measures and explain results simply | Data Analyst, Product Manager, Marketing Expert, Finance Advisor, Business Strategist |
| 28 | `risk-scoring` | Rank risks by chance and harm, and set stop points | Risk Reviewer, Business Strategist, Legal and Compliance Advisor, Privacy and Security Engineer, Operations Manager |
| 29 | `team-orchestration` | Route questions and combine expert answers | Orchestrator |
| 30 | `agent-authoring` | Create or improve agents | Meta Agent |
| 31 | `skill-authoring` | Create or improve skills | Meta Agent |

## Agents, and their skills

This is the same list, turned around, with the research files to read first.

| Agent | Skills | Reads first |
|---|---|---|
| Business Strategist | `source-research`, `competitor-review`, `feature-planning`, `budget-forecast`, `use-data`, `risk-scoring` | [market](market.md), [competitors](competitors.md), [risks](risks.md) |
| Customer Researcher | `source-research`, `competitor-review`, `customer-interviews` | [target-customers](target-customers.md), [competitors](competitors.md) |
| Product Manager | `competitor-review`, `customer-interviews`, `feature-planning`, `emergency-flags`, `screen-design`, `data-privacy`, `pricing-tests`, `project-tracking`, `use-data` | [target-customers](target-customers.md), [competitors](competitors.md) |
| Dog Training Expert | `source-research`, `fact-checking`, `plain-writing`, `dog-training-methods`, `breed-habits`, `emergency-flags` | [staffing](staffing.md), [risks](risks.md) |
| Dog Health and Gut Expert | `source-research`, `fact-checking`, `plain-writing`, `dog-nutrition-gut-health`, `emergency-flags`, `health-claim-limits` | [permits-and-licenses](permits-and-licenses.md), [risks](risks.md) |
| Content Fact Checker | `source-research`, `fact-checking`, `plain-writing`, `dog-training-methods`, `breed-habits`, `dog-nutrition-gut-health`, `emergency-flags`, `health-claim-limits` | [staffing](staffing.md), [risks](risks.md) |
| App Designer | `plain-writing`, `customer-interviews`, `feature-planning`, `screen-design`, `app-testing` | [target-customers](target-customers.md), [competitors](competitors.md) |
| App Developer | `feature-planning`, `app-building`, `data-privacy`, `app-security-review`, `app-testing`, `store-rules`, `project-tracking` | [startup-and-operating-costs](startup-and-operating-costs.md) |
| Privacy and Security Engineer | `app-building`, `data-privacy`, `app-security-review`, `vendor-review`, `risk-scoring` | [permits-and-licenses](permits-and-licenses.md), [risks](risks.md) |
| App Tester | `emergency-flags`, `app-building`, `app-testing`, `store-rules` | [permits-and-licenses](permits-and-licenses.md) |
| Finance Advisor | `fact-checking`, `budget-forecast`, `pricing-tests`, `ad-income`, `vendor-review`, `use-data` | [startup-and-operating-costs](startup-and-operating-costs.md) |
| Pricing and Ads Expert | `competitor-review`, `health-claim-limits`, `budget-forecast`, `pricing-tests`, `ad-income`, `store-rules` | [startup-and-operating-costs](startup-and-operating-costs.md), [competitors](competitors.md) |
| Legal and Compliance Advisor | `source-research`, `fact-checking`, `plain-writing`, `health-claim-limits`, `data-privacy`, `legal-checklist`, `store-rules`, `risk-scoring` | [permits-and-licenses](permits-and-licenses.md), [risks](risks.md) |
| Marketing Expert | `source-research`, `plain-writing`, `health-claim-limits`, `growth-tests`, `partner-outreach`, `use-data` | [marketing](marketing.md), [target-customers](target-customers.md) |
| App Store Launch Expert | `plain-writing`, `competitor-review`, `health-claim-limits`, `legal-checklist`, `store-rules`, `growth-tests` | [permits-and-licenses](permits-and-licenses.md), [marketing](marketing.md) |
| Partnerships Expert | `plain-writing`, `growth-tests`, `partner-outreach` | [marketing](marketing.md) |
| Operations Manager | `budget-forecast`, `legal-checklist`, `project-tracking`, `vendor-review`, `support-replies`, `risk-scoring` | [staffing](staffing.md), [startup-and-operating-costs](startup-and-operating-costs.md) |
| Customer Support Expert | `plain-writing`, `emergency-flags`, `health-claim-limits`, `data-privacy`, `support-replies` | [target-customers](target-customers.md), [risks](risks.md) |
| Data Analyst | `data-privacy`, `ad-income`, `growth-tests`, `use-data` | [marketing](marketing.md), [startup-and-operating-costs](startup-and-operating-costs.md) |
| Risk Reviewer | `source-research`, `fact-checking`, `app-security-review`, `legal-checklist`, `risk-scoring` | [risks](risks.md) |
| Orchestrator | `plain-writing`, `emergency-flags`, `team-orchestration` | [expert-roster](expert-roster.md), [decisions](decisions.md) |
| Meta Agent | `plain-writing`, `agent-authoring`, `skill-authoring` | [expert-roster](expert-roster.md), [decisions](decisions.md) |

## Rules for every agent

1. Read [decisions.md](decisions.md) first, then the [research index](README.md) and the files listed above.
2. Keep the trust labels. Never turn an [Estimate] into a fact.
3. Say "I don't know" when the proof is missing.
4. Draft messages and posts, but let the owner send them.
5. Ask the owner before spending money or sharing user data.
6. If two agents disagree, show the owner both sides. Safety wins.

## How a dog guide gets made

1. **Customer Researcher** picks a real owner question.
2. **Dog Training Expert** or **Dog Health and Gut Expert** writes the guide.
3. **Content Fact Checker** passes it or sends it back. No agent checks its own guide.
4. **Legal and Compliance Advisor** checks health claims and paid links.
5. A **real vet or trainer** checks high-risk topics.
6. **The owner** approves it.

## How it is built

Agents are in `.claude/agents/`. Skills are in `.claude/skills/`. See `CLAUDE.md` for how to use them.

This roster is our judgment, based on the research in this folder. [Estimate]
