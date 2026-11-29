---
description: Check if a pasted product link or quoted price is actually a good deal
argument-hint: <product-url-or-name>
---

Check whether this product link or price is a real deal: $ARGUMENTS

Follow the `price-check` skill:
1. Call `tote_context` first (with `about` set to the product) to load saved sizes and preferences, then continue with the request in the same turn.
2. Open the store page if a URL was given, select the shopper's variant if known, and read the buy-box price, shipping, seller, condition, and return policy.
3. Call `tote_check` with the link and your page read in `seen`, plus any competing offers from your web search.
4. Judge today's price against the 90-day usual price and low, flag any inflated "was" price, note any `codes_to_try` as untested at checkout, and give a clear buy-now or Deal Watch call.
