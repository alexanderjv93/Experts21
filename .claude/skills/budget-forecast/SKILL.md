---
name: budget-forecast
description: "Tracks the $10,000 budget and forecasts cash and break-even. Use for costs, purchases, runway, and what-if questions."
---

# Budget forecast

## Starting budget
Startup $5,500, plus 12 months at $250 ($3,000), plus $1,500 saved. Total $10,000. All are [Estimate]. Read `docs/decisions.md` for changes.

## Steps
1. Separate paid, promised, and planned money.
2. Update cash left and months left.
3. Show low, middle, and high cases.
4. Redo totals a second way.
5. Warn at $2,500 left. Ask the owner to rethink at $1,500.

## Formulas
- Months left = cash ÷ monthly cost after income
- Payers needed = monthly cost ÷ money kept per payer

## Never
Count hoped-for income as cash, give tax or investment advice, or spend money.
