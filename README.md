# Tote

[Tote](https://tote.machinecommerce.co) finds deals that fit your sizes and taste, checks if a sale is real, and saves items or price alerts from your AI. Built by [General Machines](https://generalmachines.ai).

The Claude plugin lives in [`plugin/`](plugin/). That folder is what to submit to the Claude plugin directory. The OpenAI package builder and the Gemini CLI extension stay beside it, at the repository root, so they are not part of that submission.

## Claude Code

```
/plugin marketplace add generalmachines/tote-plugin
/plugin install tote-by-machine-commerce@machine-commerce
```

The marketplace entry points at `./plugin`. Install, skills, and the connector URL are documented in [plugin/README.md](plugin/README.md). The remote MCP server is `https://tote.machinecommerce.co/mcp`.

## Gemini CLI

```bash
gemini extensions install https://github.com/generalmachines/tote-plugin
```

`gemini-extension.json` and `GEMINI.md` stay at the repository root. Setup steps for every app are in [plugin/ONBOARDING.md](plugin/ONBOARDING.md).

## OpenAI plugin package (ChatGPT and Codex)

`node scripts/build-openai-plugin.mjs` builds `dist/tote-openai-plugin.zip`, a skills-only package for the OpenAI plugin directory. It reads skills and commands from `plugin/`, converts the slash commands into skills, rewrites Claude-specific wording, leaves out `.mcp.json` and hooks, writes the OpenAI `plugin.json` from `plugin/.claude-plugin/plugin.json` plus [openai/listing.json](openai/listing.json), and validates the result. Files in `openai/skills/` replace the generated skill at the same path. Needs Node 18+ and the `zip`/`unzip` CLIs; no npm install.

`node scripts/build-openai-plugin.mjs --with-mcp` also builds `dist/tote-openai-plugin-with-mcp.zip`: the same package plus a root `mcp.json` declaring Tote's remote MCP server (`https://tote.machinecommerce.co/mcp`, streamable HTTP, OAuth) for the portal's **With MCP** route.

## Links

- Claude plugin: [plugin/README.md](plugin/README.md)
- Website: [tote.machinecommerce.co](https://tote.machinecommerce.co)
- Privacy Policy: [tote.machinecommerce.co/privacy](https://tote.machinecommerce.co/privacy)
- Terms: [tote.machinecommerce.co/terms](https://tote.machinecommerce.co/terms)
- Built by [General Machines](https://generalmachines.ai)
