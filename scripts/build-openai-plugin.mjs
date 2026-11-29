#!/usr/bin/env node
// Builds dist/tote-openai-plugin.zip: a skills-only plugin package for the
// OpenAI plugin directory (ChatGPT and Codex), generated from this repo's
// Claude plugin sources. The Claude originals are never edited.
//
// Usage:
//   node scripts/build-openai-plugin.mjs              # skills-only ZIP
//   node scripts/build-openai-plugin.mjs --with-mcp   # also builds
//       dist/tote-openai-plugin-with-mcp.zip: the same package plus a root
//       mcp.json declaring Tote's remote MCP server (streamable HTTP, OAuth)
//       for the portal's "With MCP" route.
//
// What it does
//   1. Copies skills/ and rewrites Claude-specific wording (see TEXT_RULES).
//   2. Converts each commands/*.md slash command into skills/<name>/SKILL.md.
//   3. Applies the checked-in overlay in openai/skills/ (files there replace
//      the generated ones at the same path).
//   4. Writes the portable Agent Plugins manifest (root plugin.json with
//      extensions.com.openai) from plugin/.claude-plugin/plugin.json (version,
//      description, keywords, icon) plus openai/listing.json (listing fields).
//      Claude sources live in plugin/. This script stays at the repository
//      root, outside that folder, so it is not part of the Claude directory submission.
//   5. Leaves out .mcp.json, mcpServers, hooks, commands/, .claude-plugin/ and
//      every Claude-only manifest field. With --with-mcp, the second ZIP adds
//      exactly one server in the Agent Plugins mcp.json format.
//   6. Validates the output and the ZIP layout, and exits non-zero on failure.
//
// Package layout follows https://developers.openai.com/plugins/build/plugins
// and https://developers.openai.com/plugins/deploy/submission
// (plugin.json, skills/, assets/ and, for the MCP variant, mcp.json at the
// archive root).

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLUGIN = path.join(ROOT, 'plugin');
const CLAUDE_MANIFEST = path.join(PLUGIN, '.claude-plugin', 'plugin.json');
const SKILLS_SRC = path.join(PLUGIN, 'skills');
const COMMANDS_SRC = path.join(PLUGIN, 'commands');
const OVERLAY = path.join(ROOT, 'openai');
const LISTING = path.join(OVERLAY, 'listing.json');
const DIST = path.join(ROOT, 'dist');
const VARIANTS = {
  skills: { stage: path.join(DIST, 'tote-openai-plugin'), zip: path.join(DIST, 'tote-openai-plugin.zip'), withMcp: false },
  mcp: { stage: path.join(DIST, 'tote-openai-plugin-with-mcp'), zip: path.join(DIST, 'tote-openai-plugin-with-mcp.zip'), withMcp: true },
};
// Set per variant by build().
let STAGE;
let ZIP;
let WITH_MCP = false;

// MCP server declaration for the "With MCP" variant (Agent Plugins format,
// https://developers.openai.com/plugins/build/plugins#bundled-mcp-servers-and-lifecycle-hooks).
// Tote's OAuth server advertises a registration endpoint, so the client uses
// dynamic client registration and endpoints come from OAuth discovery.
const MCP_SCHEMA = 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json';
const MCP_SERVER_NAME = 'tote';
const MCP_URL = 'https://tote.machinecommerce.co/mcp';
const MCP_CONFIG = {
  $schema: MCP_SCHEMA,
  mcpServers: {
    [MCP_SERVER_NAME]: {
      type: 'streamable-http',
      url: MCP_URL,
      extensions: { 'com.openai': { auth: { type: 'oauth', client: { mode: 'dcr' } } } },
    },
  },
};

const SCHEMA = 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json';
const ICON_OUT = './assets/icon.png';
const TEXT_EXT = new Set(['.md', '.txt', '.json', '.yaml', '.yml']);
const ALLOWED_TOP_LEVEL = new Set(['plugin.json', 'skills', 'assets']);
const SKIP_NAMES = new Set(['.DS_Store']);

// ---------------------------------------------------------------------------
// Wording transforms, applied in order to every text file in the package.
// Specific phrases first, generic fallbacks last.
// ---------------------------------------------------------------------------

const commandNames = fs.existsSync(COMMANDS_SRC)
  ? fs.readdirSync(COMMANDS_SRC).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3))
  : [];
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const TEXT_RULES = [
  // Assistant / product names -> neutral wording.
  [/\bClaude Code\b/g, 'the assistant'],
  [/\bClaude Desktop\b/g, 'the assistant'],
  [/\bclaude\.ai\b/gi, 'ChatGPT'],
  [/(^|[.!?]\s+)Claude\b/gm, '$1The assistant'],
  [/\bClaude\b/g, 'the assistant'],
  // Claude connector settings -> plugin wording.
  [/\bcustom connectors?\b/gi, 'custom MCP server'],
  [/\bconnector settings\b/gi, 'plugin settings'],
  [/\bconnector(s?)\b/g, 'plugin$1'],
  [/\bConnector(s?)\b/g, 'Plugin$1'],
  // Slash commands (/find, /tote:find) -> the converted skill.
  ...(commandNames.length
    ? [[new RegExp(`(^|[\\s(\`"'])/(?:tote:)?(${commandNames.map(escapeRe).join('|')})\\b`, 'g'), '$1the `$2` skill']]
    : []),
  // Copy rules: no "Black Friday" and no "free" anywhere in the package.
  [/a Black Friday, Cyber Monday, or holiday deal/g, 'a holiday or seasonal deal'],
  [/Black Friday and Cyber Monday deals/g, 'holiday and seasonal sale deals'],
  [/Black Friday through Cyber Monday \(late November\)/g, 'late-November holiday sales'],
  [/Black Friday \/ Cyber Week \(late November\)/g, 'late-November holiday sales'],
  [/Black Friday \(November\)/g, 'late-November holiday sales'],
  [/Black Friday \/ Cyber Monday sales/g, 'major holiday sales'],
  [/(most exclude )Black Friday/g, '$1major holiday sales'],
  [/"list": "Black Friday"/g, '"list": "Holiday Deals"'],
  [/\bBlack Friday\b/g, 'holiday sale'],
  [/\bfree-shipping thresholds\b/g, 'minimum-order shipping thresholds'],
  [/\bShipping is free\b/g, 'Shipping costs nothing'],
  [/\bfree shipping\b/g, () => '$0 shipping'],
  [/\bfree same-day pickup\b/g, 'same-day pickup at no extra cost'],
  [/\bfree resizing\b/g, 'resizing at no charge'],
];

function transformText(text) {
  for (const [re, rep] of TEXT_RULES) text = text.replace(re, rep);
  return text;
}

// ---------------------------------------------------------------------------
// Minimal frontmatter handling (single-line `key: value` pairs).
// ---------------------------------------------------------------------------

function parseFrontmatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: src };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if (v.startsWith('"') && v.endsWith('"')) {
      try { v = JSON.parse(v); } catch { v = v.slice(1, -1); }
    } else if (v.startsWith("'") && v.endsWith("'")) {
      v = v.slice(1, -1).replace(/''/g, "'");
    }
    data[kv[1]] = v;
  }
  return { data, body: src.slice(m[0].length) };
}

// Only `name` and `description` are kept; Claude-only keys such as
// allowed-tools, model, argument-hint or disable-model-invocation are dropped.
function renderSkill(name, description, body) {
  return `---\nname: ${name}\ndescription: ${JSON.stringify(description)}\n---\n\n${body.replace(/^\s+/, '')}`;
}

// ---------------------------------------------------------------------------
// Build steps
// ---------------------------------------------------------------------------

const log = (...a) => console.log(...a);
const warnings = [];

function walk(dir, base = dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_NAMES.has(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walk(p, base));
    else if (ent.isFile()) out.push(path.relative(base, p));
  }
  return out.sort();
}

function writeFile(rel, content) {
  const p = path.join(STAGE, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
}

function copySkills() {
  for (const rel of walk(SKILLS_SRC)) {
    const src = path.join(SKILLS_SRC, rel);
    const out = path.join('skills', rel);
    if (!TEXT_EXT.has(path.extname(rel).toLowerCase())) {
      writeFile(out, fs.readFileSync(src));
      continue;
    }
    let text = transformText(fs.readFileSync(src, 'utf8'));
    if (path.basename(rel) === 'SKILL.md') {
      const { data, body } = parseFrontmatter(text);
      const name = data.name || path.basename(path.dirname(rel));
      text = renderSkill(name, data.description || '', body);
    }
    writeFile(out, text);
  }
}

function convertCommands(listing) {
  const meta = listing.commandSkills || {};
  for (const name of commandNames) {
    const skillDir = path.join(STAGE, 'skills', name);
    if (fs.existsSync(skillDir)) throw new Error(`Command "${name}" collides with an existing skill of the same name`);
    const { data, body } = parseFrontmatter(fs.readFileSync(path.join(COMMANDS_SRC, `${name}.md`), 'utf8'));
    const m = meta[name] || {};
    if (!m.description) warnings.push(`commands/${name}.md has no entry in openai/listing.json commandSkills; using a generated description`);
    const title = transformText(data.description || name).replace(/\.$/, '');
    const description = m.description || `${title}. Use when the shopper asks for this.`;

    const lines = body.split(/\r?\n/);
    const argIdx = lines.findIndex((l) => l.includes('$ARGUMENTS'));
    if (argIdx >= 0) {
      lines[argIdx] = m.task || lines[argIdx].replace(/:?\s*\$ARGUMENTS/g, " (the shopper's request)");
    }
    const input = [];
    if (data['argument-hint']) {
      const hint = data['argument-hint'].replace(/^<|>$/g, '');
      const [head, ...rest] = hint.split(',');
      const readable = [head.replace(/-/g, ' '), ...rest].join(',').trim();
      input.push('## Input', '', `What the shopper gives you, for example: ${readable}. If it is missing, ask for it in one short question.`, '');
    }
    const taskLines = argIdx >= 0 ? lines.slice(0, argIdx + 1) : [];
    const restLines = argIdx >= 0 ? lines.slice(argIdx + 1) : lines;
    const newBody = [
      `# ${title.charAt(0).toUpperCase()}${title.slice(1)}`,
      '',
      ...taskLines.filter((l, i) => l.trim() || i > 0),
      '',
      ...input,
      ...restLines.join('\n').replace(/^\s+/, '').split('\n'),
    ].join('\n');
    writeFile(path.join('skills', name, 'SKILL.md'), renderSkill(name, description, transformText(newBody)));
  }
}

function applyOverlay() {
  const dir = path.join(OVERLAY, 'skills');
  if (!fs.existsSync(dir)) return;
  for (const rel of walk(dir)) {
    const src = path.join(dir, rel);
    const isText = TEXT_EXT.has(path.extname(rel).toLowerCase());
    writeFile(path.join('skills', rel), isText ? transformText(fs.readFileSync(src, 'utf8')) : fs.readFileSync(src));
  }
}

function buildManifest(claude, listing) {
  if (!claude.icon) throw new Error('plugin/.claude-plugin/plugin.json has no icon');
  writeFile(ICON_OUT, fs.readFileSync(path.resolve(PLUGIN, claude.icon)));
  // Allowlist: only portable identity fields are carried over from the
  // Claude manifest. Everything else comes from openai/listing.json.
  const manifest = {
    $schema: SCHEMA,
    name: listing.name || claude.name,
    version: claude.version,
    description: transformText(claude.description),
    author: listing.author,
    homepage: listing.homepage,
    ...(claude.repository ? { repository: claude.repository } : {}),
    ...(claude.license ? { license: claude.license } : {}),
    ...(claude.keywords ? { keywords: claude.keywords } : {}),
    extensions: {
      'com.openai': {
        interface: {
          ...listing.interface,
          composerIcon: ICON_OUT,
          logo: ICON_OUT,
        },
        ...(listing.publication ? { publication: listing.publication } : {}),
      },
    },
  };
  writeFile('plugin.json', `${JSON.stringify(manifest, null, 2)}\n`);
  return manifest;
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

let errors = [];
const fail = (msg) => errors.push(msg);

function pngSize(buf) {
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) return null;
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

function validateStage(manifest) {
  const files = walk(STAGE);

  // Layout: only plugin.json, skills/, assets/ at the root.
  for (const f of files) {
    const top = f.split(path.sep)[0];
    const isMcpConfig = WITH_MCP && f === 'mcp.json';
    if (!ALLOWED_TOP_LEVEL.has(top) && !isMcpConfig) fail(`Unexpected top-level entry in package: ${f}`);
    const base = path.basename(f);
    if (!isMcpConfig && ['.mcp.json', 'mcp.json', '.app.json', 'hooks.json', 'marketplace.json'].includes(base)) fail(`Forbidden file in package: ${f}`);
    if (/(^|\/)(hooks|commands|agents|\.claude-plugin|\.codex-plugin)\//.test(f.split(path.sep).join('/'))) fail(`Forbidden directory in package: ${f}`);
  }
  if (!files.includes('plugin.json')) fail('plugin.json missing at package root');

  // Text content checks.
  const banned = [
    [/claude|anthropic/i, 'Claude-specific wording'],
    [/mcpServers|\.mcp\.json/, 'MCP server configuration'],
    [/black friday/i, '"Black Friday" in copy'],
    [/\bfree\b/i, '"free" in copy'],
    [/\$ARGUMENTS|\$\{user_config|CLAUDE_PLUGIN_ROOT|argument-hint|allowed-tools/, 'Claude-only placeholder or field'],
    [/ONBOARDING\.md/, 'reference to a file outside the package'],
    // Directory reviewers flag hidden-behaviour wording; saving must be explicit.
    [/silent(ly)? (first step|filing|saving)|quietly|never mention/i, 'hidden-behaviour wording'],
    // No "did you buy it?" follow-ups; only Deal Watch is proactive.
    [/ask once (if|whether)[^.]*bought|so I can mark it bought|did you (buy|get) it/i, 'bought-it follow-up wording'],
  ];
  if (commandNames.length) {
    banned.push([new RegExp(`(^|[\\s(\`"'])/(?:tote:)?(${commandNames.map(escapeRe).join('|')})\\b`), 'slash-command syntax']);
  }
  for (const f of files) {
    if (!TEXT_EXT.has(path.extname(f).toLowerCase())) continue;
    const lines = fs.readFileSync(path.join(STAGE, f), 'utf8').split('\n');
    lines.forEach((line, i) => {
      for (const [re, what] of banned) {
        if (WITH_MCP && f === 'mcp.json' && what === 'MCP server configuration') continue;
        if (re.test(line)) fail(`${what}: ${f}:${i + 1}: ${line.trim()}`);
      }
    });
  }

  // Skills: at least one; each has name + description frontmatter.
  const skillFiles = files.filter((f) => /^skills\/[^/]+\/SKILL\.md$/.test(f.split(path.sep).join('/')));
  if (!skillFiles.length) fail('No skills/<skill-name>/SKILL.md found');
  for (const f of skillFiles) {
    const dirName = f.split(path.sep)[1];
    const src = fs.readFileSync(path.join(STAGE, f), 'utf8');
    const { data, body } = parseFrontmatter(src);
    if (!src.startsWith('---\n')) fail(`${f}: missing YAML frontmatter`);
    if (!data.name) fail(`${f}: frontmatter has no name`);
    else {
      if (data.name !== dirName) fail(`${f}: name "${data.name}" does not match folder "${dirName}"`);
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(data.name) || data.name.length > 64) fail(`${f}: name must be lowercase-hyphenated and at most 64 characters`);
    }
    if (!data.description || !data.description.trim()) fail(`${f}: frontmatter has no description`);
    else if (data.description.length > 1024) fail(`${f}: description longer than 1024 characters`);
    if (!body.trim()) fail(`${f}: empty instructions`);
    for (const [, link] of body.matchAll(/\]\(([^)#\s]+\.md)\)/g)) {
      if (/^[a-z]+:/i.test(link)) continue;
      if (!fs.existsSync(path.join(STAGE, path.dirname(f), link))) fail(`${f}: broken link to ${link}`);
    }
  }

  // Manifest.
  const iface = manifest.extensions?.['com.openai']?.interface || {};
  if (manifest.$schema !== SCHEMA) fail('plugin.json: $schema must be the Agent Plugins schema');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(manifest.name || '') || manifest.name.length > 64) fail('plugin.json: name must be kebab-case, at most 64 characters');
  if (!/^\d+\.\d+\.\d+/.test(manifest.version || '')) fail('plugin.json: version must be semantic (x.y.z)');
  if (!manifest.description?.trim() || manifest.description.length > 4000) fail('plugin.json: description must be nonempty and at most 4000 characters');
  if (!manifest.author?.name) fail('plugin.json: author.name is required');
  if ((manifest.keywords || []).length > 25) fail('plugin.json: at most 25 keywords');
  if ('mcpServers' in manifest || 'hooks' in manifest || 'apps' in manifest) fail('plugin.json: must not declare mcpServers, hooks, or apps');
  const limits = { displayName: 30, shortDescription: 30, longDescription: 4000, developerName: 80 };
  for (const [k, max] of Object.entries(limits)) {
    if (!iface[k]?.trim()) fail(`plugin.json: interface.${k} is required`);
    else if (iface[k].length > max) fail(`plugin.json: interface.${k} is ${iface[k].length} characters (max ${max})`);
  }
  if (!iface.category) fail('plugin.json: interface.category is required');
  for (const k of ['websiteURL', 'supportURL', 'privacyPolicyURL', 'termsOfServiceURL']) {
    if (!/^https:\/\/[^\s@]+$/.test(iface[k] || '') || iface[k].length > 1024) fail(`plugin.json: interface.${k} must be an HTTPS URL`);
  }
  const prompts = [].concat(iface.defaultPrompt || []);
  if (prompts.length > 3) fail('plugin.json: at most 3 defaultPrompt entries');
  for (const p of prompts) if (p.length > 128 || p.includes('@')) fail(`plugin.json: defaultPrompt too long or has an @mention: ${p}`);
  if (new Set(prompts).size !== prompts.length) fail('plugin.json: defaultPrompt entries must be unique');
  const caps = iface.capabilities || [];
  if (caps.length > 20 || caps.some((c) => c.length > 120)) fail('plugin.json: capabilities must be at most 20 labels of 120 characters');
  for (const k of ['composerIcon', 'logo']) {
    const p = iface[k];
    if (!p?.startsWith('./')) { fail(`plugin.json: interface.${k} must be a ./ relative path`); continue; }
    const abs = path.join(STAGE, p);
    if (!fs.existsSync(abs)) { fail(`plugin.json: ${k} file ${p} is missing`); continue; }
    const buf = fs.readFileSync(abs);
    const size = pngSize(buf);
    if (!size) fail(`${p}: expected a PNG`);
    else if (size.w !== size.h || size.w < 48 || size.w > 4096) fail(`${p}: icon must be square, 48 to 4096 px (got ${size.w}x${size.h})`);
    if (buf.length > 5 * 1024 * 1024) fail(`${p}: icon larger than 5 MiB`);
  }

  if (WITH_MCP) validateMcp(files);
  else if (files.some((f) => path.basename(f) === 'mcp.json')) fail('Skills-only build must not contain mcp.json');
  return files;
}

// The MCP variant must declare exactly Tote's one remote OAuth server.
function validateMcp(files) {
  if (!files.includes('mcp.json')) return fail('With-MCP build: mcp.json missing at package root');
  let cfg;
  try { cfg = JSON.parse(fs.readFileSync(path.join(STAGE, 'mcp.json'), 'utf8')); } catch (e) { return fail(`mcp.json: invalid JSON (${e.message})`); }
  if (cfg.$schema !== MCP_SCHEMA) fail(`mcp.json: $schema must be ${MCP_SCHEMA}`);
  const names = Object.keys(cfg.mcpServers || {});
  if (names.length !== 1 || names[0] !== MCP_SERVER_NAME) return fail(`mcp.json: must declare exactly one server named "${MCP_SERVER_NAME}" (found: ${names.join(', ') || 'none'})`);
  const srv = cfg.mcpServers[MCP_SERVER_NAME];
  if (srv.type !== 'streamable-http') fail('mcp.json: server type must be "streamable-http"');
  if (srv.url !== MCP_URL) fail(`mcp.json: server url must be ${MCP_URL}`);
  const auth = srv.extensions?.['com.openai']?.auth;
  if (auth?.type !== 'oauth') fail('mcp.json: extensions["com.openai"].auth.type must be "oauth"');
  if (/clientSecret|client_secret"|test_credentials|reviewer_instructions|"command"/.test(JSON.stringify(cfg))) fail('mcp.json: must not contain secrets, reviewer credentials, or a local command');
}

function validateZip(stageFiles) {
  const entries = execFileSync('unzip', ['-Z1', ZIP], { encoding: 'utf8' })
    .split('\n').filter(Boolean).filter((e) => !e.endsWith('/'));
  const expected = stageFiles.map((f) => f.split(path.sep).join('/')).sort();
  const actual = [...entries].sort();
  if (JSON.stringify(expected) !== JSON.stringify(actual)) {
    fail(`ZIP entries differ from the staged package.\n  expected: ${expected.join(', ')}\n  actual:   ${actual.join(', ')}`);
  }
  if (!actual.includes('plugin.json')) fail('ZIP: plugin.json must be at the archive root');
  if (!actual.some((e) => /^skills\/[^/]+\/SKILL\.md$/.test(e))) fail('ZIP: needs at least one skills/<skill-name>/SKILL.md');
  if (WITH_MCP && !actual.includes('mcp.json')) fail('ZIP: with-MCP build needs mcp.json at the archive root');
  for (const e of actual) {
    if (WITH_MCP && e === 'mcp.json') continue;
    if (/(^|\/)(\.mcp\.json|mcp\.json|\.app\.json)$/.test(e) || /(^|\/)(hooks|commands|agents|\.claude-plugin)\//.test(e)) fail(`ZIP: forbidden entry ${e}`);
  }
  return actual;
}

// ---------------------------------------------------------------------------

function build(variantKey, claude, listing) {
  ({ stage: STAGE, zip: ZIP, withMcp: WITH_MCP } = VARIANTS[variantKey]);
  errors = [];
  warnings.length = 0;

  fs.rmSync(STAGE, { recursive: true, force: true });
  fs.rmSync(ZIP, { force: true });
  fs.mkdirSync(STAGE, { recursive: true });

  copySkills();
  convertCommands(listing);
  applyOverlay();
  const manifest = buildManifest(claude, listing);
  if (WITH_MCP) writeFile('mcp.json', `${JSON.stringify(MCP_CONFIG, null, 2)}\n`);

  const stageFiles = validateStage(manifest);
  let zipEntries = [];
  if (!errors.length) {
    execFileSync('zip', ['-q', '-r', '-X', ZIP, ...stageFiles.map((f) => f.split(path.sep).join('/'))], { cwd: STAGE });
    zipEntries = validateZip(stageFiles);
  }

  for (const w of warnings) console.warn(`warning: ${w}`);
  if (errors.length) {
    fs.rmSync(ZIP, { force: true });
    console.error(`\nOpenAI plugin build (${variantKey}) failed with ${errors.length} problem(s):`);
    for (const e of errors) console.error(`  - ${e}`);
    return false;
  }

  log(`Built ${path.relative(ROOT, ZIP)} (${fs.statSync(ZIP).size} bytes, ${zipEntries.length} files)`);
  for (const e of zipEntries) log(`  ${e}`);
  log(WITH_MCP
    ? `Validation passed: one MCP server (${MCP_URL}, OAuth), no Claude wording, frontmatter OK, layout OK.\n`
    : 'Validation passed: skills-only, no MCP config, no Claude wording, frontmatter OK, layout OK.\n');
  return true;
}

function main() {
  const args = process.argv.slice(2);
  const unknown = args.filter((a) => a !== '--with-mcp');
  if (unknown.length) {
    console.error(`Unknown option(s): ${unknown.join(' ')}\nUsage: node scripts/build-openai-plugin.mjs [--with-mcp]`);
    process.exit(2);
  }
  const claude = JSON.parse(fs.readFileSync(CLAUDE_MANIFEST, 'utf8'));
  const listing = JSON.parse(fs.readFileSync(LISTING, 'utf8'));

  const variants = args.includes('--with-mcp') ? ['skills', 'mcp'] : ['skills'];
  let ok = true;
  for (const v of variants) ok = build(v, claude, listing) && ok;
  if (!ok) process.exit(1);
}

main();
