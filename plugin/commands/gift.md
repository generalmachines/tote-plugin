---
description: Plan gift ideas for someone using Tote's saved recipients, budget, and deadline
argument-hint: <who-and-budget, e.g. my sister under $60>
---

Plan gift ideas for: $ARGUMENTS

Follow the `gift-planning` skill:
1. Call `tote_context` first to load saved details for this recipient (sizes, likes, dislikes, past gifts, dates, ship-to country), then continue with the request in the same turn.
2. Ask at most one quick question only if missing info (budget, deadline, or size) changes the pick.
3. Run your own web search alongside `tote_search` (`mode: "gifts"`, `for: "<recipient>"`) and check 2 to 8 specific picks via `tote_check`.
4. Verify delivery timing and return policy on the top pick, avoid repeats, and offer to save the picks to a named gift list.
