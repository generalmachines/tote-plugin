# Tote

[Tote](https://tote.machinecommerce.co): Find deals that fit your sizes and taste, check if a sale is real, and save items or price alerts right from your AI.

Tote remembers your sizes and taste so your AI finds products and deals that fit you. It checks 90 days of price history to tell you if a sale is real, and lets you save items to lists or set Deal Watch alerts. Tote is free and never buys or pays, so you always check out yourself.

This repository installs as a Claude Code plugin (8 skills plus 4 slash commands) or a Gemini CLI extension, connecting your AI to Tote's remote MCP server.

## What it does

- Remembers your sizes, fit notes, liked and avoided brands, budget habits, country, postal code, friends and family cards, wishlists, and past picks.
- Checks today's store prices against 90-day usual prices and lows so you can spot real sales vs inflated "was" prices.
- Finds live deal drops and store promo codes across the US, UK, Germany, Canada, and Australia.
- Compares 2 to 8 products across Tote and live web search, then makes one clear pick with its trade-off.
- Re-checks live price, stock, size, and return rules before handing you the store link.
- Runs Deal Watch alerts for items you want to wait on.

Tote and Claude never buy, sign in to stores, or enter payment details for you. You always complete checkout yourself on the store's site.

## Install in Claude Code

```
/plugin marketplace add generalmachines/tote-plugin
/plugin install tote@machine-commerce
```

Or from your shell:

```bash
claude plugin marketplace add generalmachines/tote-plugin
claude plugin install tote@machine-commerce
```

On the first Tote tool call, Claude opens Tote's sign-in page in your browser (OAuth). No API keys or personal links are stored in this plugin.

## Install in Gemini CLI

```bash
gemini extensions install https://github.com/generalmachines/tote-plugin
```

On the first Tote tool call (or via `/mcp auth tote`), Gemini CLI opens Tote's sign-in page in your browser (OAuth). No API keys or personal links are stored in this extension.

## Add to Grok Bot

One tap from the listing: [grok-bot.directory/apps/tote](https://grok-bot.directory/apps/tote). It adds Tote's connector and all 8 skills to your bot. Or open your bot > **General** > **Bot's connectors** > **Add**, choose a custom connector of type **Remote HTTPS** with `https://tote.machinecommerce.co/mcp`, and sign in with Tote.

## Use with claude.ai, ChatGPT, or Gemini

Add Tote's plain remote MCP connector URL directly in any supported client:

```
https://tote.machinecommerce.co/mcp
```

- **claude.ai (web, desktop, mobile):** Open **Plugins** in the sidebar, add a custom connector with `https://tote.machinecommerce.co/mcp`, and sign in with Tote.
- **Claude app, full plugin with skills:** **Plugins** > **Add** > **Add marketplace** > `generalmachines/tote-plugin`, install **Tote**, then connect it on the plugin's **Connectors** tab.
- **ChatGPT and Gemini:** Add `https://tote.machinecommerce.co/mcp` as a custom MCP connector and sign in with Tote when prompted.

## Included skills and commands

### Skills (trigger automatically when shopping)

- `tote-setup`: when Tote isn't connected, reads [ONBOARDING.md](ONBOARDING.md) and walks you through connecting it in your app.
- `tote-shopping`: umbrella shopping workflow (context first, search wide, check together, save with `tote_remember`, verified buy link last).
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

## OpenAI plugin package (ChatGPT and Codex)

`node scripts/build-openai-plugin.mjs` builds `dist/tote-openai-plugin.zip`, a skills-only package for the OpenAI plugin directory. It converts the slash commands into skills, rewrites Claude-specific wording, leaves out `.mcp.json` and hooks, writes the OpenAI `plugin.json` from `.claude-plugin/plugin.json` plus [openai/listing.json](openai/listing.json), and validates the result. Files in `openai/skills/` replace the generated skill at the same path. Needs Node 18+ and the `zip`/`unzip` CLIs; no npm install.

`node scripts/build-openai-plugin.mjs --with-mcp` also builds `dist/tote-openai-plugin-with-mcp.zip`: the same package plus a root `mcp.json` declaring Tote's remote MCP server (`https://tote.machinecommerce.co/mcp`, streamable HTTP, OAuth) for the portal's **With MCP** route.

## Links

- Setup steps for every app: [ONBOARDING.md](ONBOARDING.md)

- Website: [tote.machinecommerce.co](https://tote.machinecommerce.co)
- Privacy Policy: [tote.machinecommerce.co/privacy](https://tote.machinecommerce.co/privacy)
