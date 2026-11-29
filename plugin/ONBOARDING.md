# Connect Tote

Tote is a remote connector at `https://tote.machinecommerce.co/mcp`. It signs in with Tote (Google) in the browser. There is never a key, token, or personal link to paste.

If the `tote_*` tools are already available, skip this and go straight to the shopping request.

## Connect, by client

Give the shopper only the steps for the app they are using right now.

- **Claude Code:** run `/plugin marketplace add generalmachines/tote-plugin`, then `/plugin install tote-by-machine-commerce@machine-commerce`. Connector only: `claude mcp add --transport http tote https://tote.machinecommerce.co/mcp`. Then run `/mcp`, pick **tote**, and sign in.
- **claude.ai (web, desktop, mobile):** open **Plugins** in the sidebar > **Add** > **Add custom connector**. Name it **Tote**, paste `https://tote.machinecommerce.co/mcp`, click **Continue**, and sign in. For the full plugin with skills: **Plugins** > **Add** > **Add marketplace** > `generalmachines/tote-plugin`, install **Tote by Machine Commerce**, then connect it on the plugin's **Connectors** tab. In a chat, open **+** > Connectors and turn Tote on.
- **Gemini CLI:** run `gemini extensions install https://github.com/generalmachines/tote-plugin`, restart Gemini, then run `/mcp auth tote`.
- **Cursor:** add this to `~/.cursor/mcp.json` (or the project's `.cursor/mcp.json`), then sign in when Cursor asks:
  ```json
  { "mcpServers": { "tote": { "url": "https://tote.machinecommerce.co/mcp" } } }
  ```
- **Codex CLI:** run `codex mcp add tote --url https://tote.machinecommerce.co/mcp`, then `codex mcp login tote`.
- **Grok Bot:** one tap: [Add to Grok Bot](https://grok-bot.directory/apps/tote). Or by hand: open the bot > **General** > **Bot's connectors** > **Add** > custom connector. Name **Tote**, type **Remote HTTPS**, server URL `https://tote.machinecommerce.co/mcp`, leave headers and Client ID empty, click **Add plugin**, and sign in.
- **ChatGPT:** open **Plugins** in the sidebar > **Add** > **Add custom MCP server**. Name **Tote**, Server URL `https://tote.machinecommerce.co/mcp` (keep the `/mcp`), Authentication **OAuth**, then sign in with Tote.
- **Any other AI app:** add a remote MCP server with the URL `https://tote.machinecommerce.co/mcp` and sign in with Tote when asked. If the app takes a JSON config:
  ```json
  { "mcpServers": { "tote": { "type": "http", "url": "https://tote.machinecommerce.co/mcp" } } }
  ```
  For apps that only run local servers:
  ```json
  { "mcpServers": { "tote": { "command": "npx", "args": ["-y", "mcp-remote", "https://tote.machinecommerce.co/mcp"] } } }
  ```

If you can add connectors yourself (for example, Grok Bot), add `https://tote.machinecommerce.co/mcp` as a custom connector named `tote` and ask the shopper to tap sign in once.

## After it connects

1. Call `tote_context` right away. It loads their sizes, taste, and lists, so don't run a setup interview.
2. Carry on with what they asked for. Never stop at "you're connected".

## While it isn't connected

Keep helping with your own web search and store pages. Say once that Tote would remember their sizes and check price history, then drop it.

## Never

- Never ask for a password, API key, token, or a `?u=` link, and never paste one into chat.
- Never sign in for the shopper. They tap sign in themselves.
