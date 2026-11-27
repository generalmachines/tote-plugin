# Tote for Claude Code

Find deals that fit your sizes and taste, check if a sale is real, and save items or price alerts right from your AI.

Tote remembers your sizes and taste so your AI finds products and deals that fit you. It checks 90 days of price history to tell you if a sale is real, and lets you save items to lists or set Deal Watch alerts. Tote is free and never buys or pays, so you always check out yourself.

This plugin connects Claude to Tote's remote MCP server (`https://tote.machinecommerce.co/mcp`) and adds 7 shopping skills plus 4 slash commands. Built by [Machine Commerce](https://tote.machinecommerce.co).

## What it does

- Remembers your sizes, fit notes, liked and avoided brands, budget habits, country, postal code, friends and family cards, wishlists, and past picks.
- Checks today's store prices against 90-day usual prices and lows so you can spot real sales vs inflated "was" prices.
- Finds live deal drops and store promo codes across the US, UK, Germany, Canada, and Australia.
- Compares 2 to 8 products across Tote and live web search, then makes one clear pick with its trade-off.
- Re-checks live price, stock, size, and return rules before handing you the store link.
- Runs quiet Deal Watch alerts for items you want to wait on.

Tote and Claude never buy, sign in to stores, or enter payment details for you. You always complete checkout yourself on the store's site.

## Install in Claude Code

Run these two commands inside Claude Code:

```
/plugin marketplace add generalmachines/tote-plugin
/plugin install tote@machine-commerce
```

On the first Tote tool call, Claude opens Tote's sign-in page in your browser (OAuth). No API keys or personal links are stored in this plugin.

You can also install from your shell:

```bash
claude plugin marketplace add generalmachines/tote-plugin
claude plugin install tote@machine-commerce
```

## Use Tote on claude.ai, ChatGPT, and Gemini

You can connect Tote anywhere remote MCP connectors are supported using the plain connector URL:

```
https://tote.machinecommerce.co/mcp
```

- **claude.ai (web, desktop, mobile):** Open **Settings** (or **Customize**) > **Connectors** > **Add custom connector**, name it **Tote**, paste `https://tote.machinecommerce.co/mcp`, click **Continue**, and sign in with Tote (OAuth). In any chat, open **+** > **Connectors** and toggle **Tote** on.
- **ChatGPT and Gemini:** Add `https://tote.machinecommerce.co/mcp` as a custom MCP server / connector in your client settings and sign in with Tote when prompted (no API key or personal link to paste).

## Included skills and commands

### Skills (trigger automatically when shopping)

- `tote-shopping`: umbrella shopping workflow (context first, search wide, check together, save quietly, verified buy link last).
- `price-check`: checks whether a quoted price or pasted link is a real deal against 90-day history, seller, condition, landed cost, and returns.
- `compare-and-pick`: compares 2 to 8 products side by side and makes one clear pick with its trade-off.
- `deal-hunting`: Black Friday, Cyber Monday, live deal drops, local flyers, untested promo codes, and Deal Watch targets.
- `gift-planning`: recipient memory, budgets, arrival dates, avoiding repeats, and named gift lists.
- `sizes-and-fit`: saved sizes, width codes, brand fit notes, and variant stock verification.
- `checkout-handoff`: live offer re-check, the store link, and recording whether you bought or returned it.

### Slash commands

- `/tote:check-link <url-or-product>`: verify if a pasted link or price is actually a deal.
- `/tote:find <what-you-want>`: find the best option for a need and budget.
- `/tote:gift <who-and-budget>`: plan gift ideas for someone.
- `/tote:real-deal <deal-or-category>`: check if a Black Friday or holiday sale is real.

## What data Tote keeps

Tote stores only the shopping details you share or save:

- Sizes, width, and fit notes.
- Liked and avoided brands, stores, colors, and budget habits.
- Country, currency, and postal/ZIP code (for local stores, delivery estimates, and weekly flyers).
- Friends and family cards you ask Tote to remember (names, sizes, likes, dislikes, dates).
- Wishlists, watched items, shortlisted picks, and purchases you confirm.

Tote never sees your other chats, source code, login credentials, or payment cards. Tote takes no pay-to-rank fees from stores, and you can view, edit, or delete everything at [tote.machinecommerce.co](https://tote.machinecommerce.co). See the [Privacy Policy](https://tote.machinecommerce.co/privacy) for full details.
