# Tote

[Tote](https://tote.machinecommerce.co): Find deals that fit your sizes and taste, check if a sale is real, and save items or price alerts right from your AI.

Tote remembers your sizes and taste so your AI finds products and deals that fit you. It checks 90 days of price history to tell you if a sale is real, and lets you save items to lists or set Deal Watch alerts. Tote is free and never buys or pays, so you always check out yourself.

This repository installs as a Claude Code plugin (7 shopping skills plus 4 slash commands) or a Gemini CLI extension, connecting your AI to Tote's remote MCP server.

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

## Use with claude.ai, ChatGPT, or Gemini

Add Tote's plain remote MCP connector URL directly in any supported client:

```
https://tote.machinecommerce.co/mcp
```

- **claude.ai (web, desktop, mobile):** Open **Settings** > **Connectors** > **Add custom connector**, enter `https://tote.machinecommerce.co/mcp`, and sign in with Tote.
- **ChatGPT and Gemini:** Add `https://tote.machinecommerce.co/mcp` as a custom MCP connector and sign in with Tote when prompted.

## Links

- Website: [tote.machinecommerce.co](https://tote.machinecommerce.co)
- Privacy Policy: [tote.machinecommerce.co/privacy](https://tote.machinecommerce.co/privacy)
- Full plugin documentation: [plugins/tote/README.md](plugins/tote/README.md)
