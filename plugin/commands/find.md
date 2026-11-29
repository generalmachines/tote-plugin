---
description: Find the best product for a need and budget using Tote memory and live stores
argument-hint: <what-you-want, e.g. running shoes under $130>
---

Find the best option for: $ARGUMENTS

Follow the `tote-shopping` and `compare-and-pick` skills:
1. Call `tote_context` first (with `about`) to load saved sizes and preferences, then continue with the request in the same turn. If the shopper states a new durable fact here, save it with `tote_remember` `preferences`.
2. Run `tote_search` alongside your own web search, applying saved sizes, avoided brands, market, and today's budget.
3. Send the top 2 to 8 contenders into `tote_check` with hard constraints in `want`, open the winning store page to verify real price and variant stock, and send what you saw back as `seen`.
4. Lead with one clear pick, its honest trade-off, and one proactive next move (verified buy link, Deal Watch, or save to a named list). If `ui_rendered` is true, keep the reply to 2 to 4 crisp lines.
