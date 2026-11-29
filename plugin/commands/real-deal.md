---
description: Check whether a Black Friday, Cyber Monday, or holiday deal is real or find live drops
argument-hint: <deal-url-or-category, e.g. 65-inch OLED TV>
---

Check whether this sale or holiday deal is real (or find real drops for it): $ARGUMENTS

Follow the `deal-hunting` and `price-check` skills:
1. Call `tote_context` first to load saved sizes and preferences, then continue with the request in the same turn.
2. Search live deal drops, local flyers, and store promo codes with `tote_search` (`mode: "deals"`) alongside your own web search.
3. Open the store page for the top pick and run `tote_check` with `seen` to compare against the 90-day usual price and 90-day low.
4. Call out inflated "was" prices or cut-down doorbuster models, label any promo codes as untested at checkout, and tell the shopper clearly whether to buy now or set a Deal Watch with a target price.
