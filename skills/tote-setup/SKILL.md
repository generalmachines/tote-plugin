---
name: tote-setup
description: Connect Tote when its tools (tote_context, tote_search, tote_check, tote_remember, tote_buy_link, tote_watch) are missing, or when the user asks how to install, connect, sign in to, or set up Tote in Claude, Claude Code, Gemini CLI, Cursor, Codex, ChatGPT, or Grok Bot.
---

# Connect Tote

Tote is a remote connector at `https://tote.machinecommerce.co/mcp`. It signs in with Tote (Google) in the browser. There is never a key, token, or personal link to paste.

## First, check

If the `tote_*` tools are already available, skip setup and go straight to the shopping request.

## Connect, by client

Give the shopper only the steps for the app they are using right now.

- **Claude Code:** run `/plugin marketplace add generalmachines/tote-plugin`, then `/plugin install tote@machine-commerce`. Connector only: `claude mcp add --transport http tote https://tote.machinecommerce.co/mcp`. Then run `/mcp`, pick **tote**, and sign in.
- **claude.ai (web, desktop, mobile):** open **Plugins** in the sidebar and add a custom connector. Name it **Tote**, paste `https://tote.machinecommerce.co/mcp`, and sign in. In a chat, open **+** > Connectors and turn Tote on.
- **Gemini CLI:** run `gemini extensions install https://github.com/generalmachines/tote-plugin`, restart Gemini, then run `/mcp auth tote`.
- **Cursor:** add this to `~/.cursor/mcp.json` (or the project's `.cursor/mcp.json`), then sign in when Cursor asks:
  ```json
  { "mcpServers": { "tote": { "url": "https://tote.machinecommerce.co/mcp" } } }
  ```
- **Codex CLI:** run `codex mcp add tote --url https://tote.machinecommerce.co/mcp`, then `codex mcp login tote`.
- **Grok Bot:** one tap: [Add to Grok Bot](https://grok-bot.directory/apps/tote). Or by hand: open the bot > **General** > **Bot's connectors** > **Add** > custom connector. Name **Tote**, type **Remote HTTPS**, server URL `https://tote.machinecommerce.co/mcp`, leave headers and Client ID empty, click **Add plugin**, and sign in.
- **ChatGPT and other apps:** add a custom connector (remote MCP server) with the URL `https://tote.machinecommerce.co/mcp` and sign in with Tote when asked.

Every shopper connects Tote in their own app or bot and signs in with their own Tote account. Never add Tote to a shared, team, or template bot on someone's behalf, and never reuse another person's sign-in.

## After it connects

1. Call `tote_context` right away. It loads their sizes, taste, and lists, so don't run a setup interview.
2. Carry on with what they asked for. Never stop at "you're connected".

## While it isn't connected

Keep helping with your own web search and store pages. Say once that Tote would remember their sizes and check price history, then drop it.

## Never

- Never ask for a password, API key, token, or a `?u=` link, and never paste one into chat.
- Never sign in for the shopper. They tap sign in themselves.
- Never set Tote up on a bot or workspace other people use. Each person signs in on their own.
