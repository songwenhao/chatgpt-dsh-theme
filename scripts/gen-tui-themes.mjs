#!/usr/bin/env node
/**
 * Generate themes/tui/chatgpt-proof.json — the ChatGPT (Proof) theme for
 * dsh-TUI (dropped into ~/.dsh-tui/themes/, see dsh-TUI docs/themes.md).
 *
 * Palette is the ChatGPT Desktop "proof" set extracted from the Windows
 * MSIX package (light surface #f5f3ed, ink #2f312d, accent #3d755d) — the
 * same source the web half's gen-client.mjs builds on. The 95-key dsh-TUI
 * colour plan follows the proof register: accent = paper green, keyword =
 * deep green, string = leaf, comment = warm gray, number/constant = orange,
 * function = blue, type = yellow, variable = red, operator = cyan;
 * semantic keys: success = green, error = red, warning = yellow,
 * merged = accent; diff backgrounds at 15% alpha (word 20%); shimmer
 * variants blend the base colour 30% towards text; rainbow slots hue-match
 * the seven dsh-TUI slots (indigo = cyan, violet = purple).
 *
 * The base surface stays on the proof paper (#f5f3ed): dsh-TUI renders its
 * own chrome, so no page-background lift is needed.
 *
 * Run: node scripts/gen-tui-themes.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT_DIR = join(root, 'themes', 'tui')

/** All keys of the dsh-TUI Theme type, in declaration order — the loader
 *  skips unknown keys, so this doubles as a guard against typos. */
const THEME_KEYS = [
  'autoAccept', 'bashBorder', 'claude', 'toolNameMutate', 'toolNameExec',
  'claudeShimmer', 'claudeBlue_FOR_SYSTEM_SPINNER', 'claudeBlueShimmer_FOR_SYSTEM_SPINNER',
  'permission', 'permissionShimmer', 'planMode', 'ide', 'promptBorder', 'promptBorderShimmer',
  'text', 'inverseText', 'inactive', 'inactiveShimmer', 'subtle', 'suggestion', 'remember',
  'background', 'success', 'error', 'warning', 'merged', 'warningShimmer',
  'diffAdded', 'diffRemoved', 'diffAddedDimmed', 'diffRemovedDimmed', 'diffAddedWord', 'diffRemovedWord',
  'toolCardBackground', 'toolCardBackgroundDim',
  'toolDotExec', 'toolDotRead', 'toolDotWrite', 'toolDotWeb', 'toolDotTask',
  'syntaxKeyword', 'syntaxString', 'syntaxComment', 'syntaxNumber', 'syntaxFunction',
  'syntaxType', 'syntaxVariable', 'syntaxOperator', 'syntaxPunctuation', 'syntaxConstant',
  'red_FOR_SUBAGENTS_ONLY', 'blue_FOR_SUBAGENTS_ONLY', 'green_FOR_SUBAGENTS_ONLY',
  'yellow_FOR_SUBAGENTS_ONLY', 'purple_FOR_SUBAGENTS_ONLY', 'orange_FOR_SUBAGENTS_ONLY',
  'pink_FOR_SUBAGENTS_ONLY', 'cyan_FOR_SUBAGENTS_ONLY',
  'professionalBlue', 'chromeYellow', 'clawd_body', 'clawd_background',
  'userMessageBackground', 'userMessageBackgroundHover', 'messageActionsBackground',
  'selectionBg', 'bashMessageBackgroundColor', 'memoryBackgroundColor',
  'rate_limit_fill', 'rate_limit_empty', 'fastMode', 'fastModeShimmer',
  'briefLabelYou', 'briefLabelClaude',
  'rainbow_red', 'rainbow_orange', 'rainbow_yellow', 'rainbow_green', 'rainbow_blue',
  'rainbow_indigo', 'rainbow_violet',
  'rainbow_red_shimmer', 'rainbow_orange_shimmer', 'rainbow_yellow_shimmer',
  'rainbow_green_shimmer', 'rainbow_blue_shimmer', 'rainbow_indigo_shimmer', 'rainbow_violet_shimmer',
  'subagentBullet', 'subagentDescription', 'subagentModel', 'subagentElapsed',
  'subagentToolName', 'subagentStatusRunning', 'subagentStatusCompleted', 'subagentStatusFailed',
]

/* ---------------- colour helpers (all palette-canonical) ---------------- */

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const toHex = (rgb) => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`

/** Blend colour `a` towards colour `b` by ratio t (0..1); shimmer variants. */
function blend(p, a, b, t) {
  const [ar, ag, ab] = channels(p[a])
  const [br, bg, bb] = channels(p[b])
  return toHex([ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t])
}

/** Palette colour + alpha byte (diff bgs 15%/20%, selection 25%). */
function alpha(p, name, ratio) {
  return p[name] + Math.round(ratio * 255).toString(16).padStart(2, '0')
}

/* ----------------------- normalized palette builders ----------------------- */

const HEX = {
  red: '#b3554d',
  green: '#3d755d',
  yellow: '#b8860b',
  orange: '#c27a3a',
  blue: '#4a6fa5',
  purple: '#7d6a94',
  cyan: '#4a8a8a',
}

/** Proof surface ramp: base = proof page paper, surfaces = sidebar paper,
 *  surface2 = hover edge (prompt border). */
const PALETTES = {
  'chatgpt-proof': {
    ...HEX,
    base: '#f9f9ed', text: '#2f312d', sub: '#5c5e56', dim: '#8a8d84', punct: '#767b70',
    surface0: '#f5f3ed', surface1: '#f5f3ed', surface2: '#e3e0cd',
  },
}

/* ------------------------------ colour plan ------------------------------ */

function buildColors(p) {
  const shimmer = (name) => blend(p, name, 'text', 0.3)
  const accent = 'green' // the proof paper green is the brand

  return {
    autoAccept: p[accent],
    bashBorder: p.purple,
    claude: p[accent],
    toolNameMutate: p.yellow,
    toolNameExec: p.cyan,
    claudeShimmer: shimmer(accent),
    claudeBlue_FOR_SYSTEM_SPINNER: p[accent],
    claudeBlueShimmer_FOR_SYSTEM_SPINNER: shimmer(accent),
    permission: p[accent],
    permissionShimmer: shimmer(accent),
    planMode: p.green,
    ide: p[accent],
    promptBorder: p.surface2,
    promptBorderShimmer: p[accent],
    text: p.text,
    inverseText: p.base,
    inactive: p.sub,
    inactiveShimmer: p.text,
    subtle: p.dim,
    suggestion: p[accent],
    remember: p[accent],
    background: p[accent],
    success: p.green,
    error: p.red,
    warning: p.yellow,
    merged: p[accent],
    warningShimmer: shimmer('yellow'),
    diffAdded: alpha(p, 'green', 0.15),
    diffRemoved: alpha(p, 'red', 0.15),
    diffAddedDimmed: alpha(p, 'green', 0.08),
    diffRemovedDimmed: alpha(p, 'red', 0.08),
    diffAddedWord: alpha(p, 'green', 0.2),
    diffRemovedWord: alpha(p, 'red', 0.2),
    toolCardBackground: p.surface0,
    toolCardBackgroundDim: p.dim,
    toolDotExec: p.green,
    toolDotRead: p.cyan,
    toolDotWrite: p[accent],
    // stays blue so the five tool dots remain distinguishable
    toolDotWeb: p.blue,
    toolDotTask: p.purple,
    // proof editor mapping: keyword deep green, string leaf,
    // number/constant orange, function blue, type yellow, variable red.
    syntaxKeyword: '#2d5f4a',
    syntaxString: p.green,
    syntaxComment: p.dim,
    syntaxNumber: p.orange,
    syntaxFunction: p.blue,
    syntaxType: p.yellow,
    syntaxVariable: p.red,
    syntaxOperator: p.cyan,
    syntaxPunctuation: p.punct,
    syntaxConstant: p.orange,
    red_FOR_SUBAGENTS_ONLY: p.red,
    blue_FOR_SUBAGENTS_ONLY: p.blue,
    green_FOR_SUBAGENTS_ONLY: p.green,
    yellow_FOR_SUBAGENTS_ONLY: p.yellow,
    purple_FOR_SUBAGENTS_ONLY: p.purple,
    orange_FOR_SUBAGENTS_ONLY: p.orange,
    // seven proof hues over seven slots — pink doubles as the red-pink.
    pink_FOR_SUBAGENTS_ONLY: p.red,
    cyan_FOR_SUBAGENTS_ONLY: p.cyan,
    professionalBlue: p[accent],
    chromeYellow: p.yellow,
    clawd_body: p.orange,
    clawd_background: p.base,
    // userMessageBackground omitted: built-in bases define '' (no fill)
    userMessageBackgroundHover: alpha(p, 'surface0', 0.5),
    messageActionsBackground: p.surface0,
    selectionBg: alpha(p, 'green', 0.25),
    bashMessageBackgroundColor: alpha(p, 'surface0', 0.6),
    memoryBackgroundColor: alpha(p, 'surface0', 0.6),
    rate_limit_fill: p[accent],
    rate_limit_empty: p.surface1,
    fastMode: p.orange,
    fastModeShimmer: shimmer('orange'),
    briefLabelYou: p.yellow,
    briefLabelClaude: p[accent],
    // seven hues over seven slots: indigo = cyan, violet = purple
    rainbow_red: p.red,
    rainbow_orange: p.orange,
    rainbow_yellow: p.yellow,
    rainbow_green: p.green,
    rainbow_blue: p.blue,
    rainbow_indigo: p.cyan,
    rainbow_violet: p.purple,
    rainbow_red_shimmer: shimmer('red'),
    rainbow_orange_shimmer: shimmer('orange'),
    rainbow_yellow_shimmer: shimmer('yellow'),
    rainbow_green_shimmer: shimmer('green'),
    rainbow_blue_shimmer: shimmer('blue'),
    rainbow_indigo_shimmer: shimmer('cyan'),
    rainbow_violet_shimmer: shimmer('purple'),
    subagentBullet: p.purple,
    subagentDescription: p.text,
    subagentModel: p.sub,
    subagentElapsed: p.sub,
    subagentToolName: p[accent],
    subagentStatusRunning: p[accent],
    subagentStatusCompleted: p.green,
    subagentStatusFailed: p.red,
  }
}

/* --------------------------------- emit ---------------------------------- */

const THEMES = [
  { id: 'chatgpt-proof', label: 'ChatGPT Paper Light', base: 'light' },
]

const HEX_VALUE = /^(?:#[0-9a-f]{6}(?:[0-9a-f]{2})?|)$/

mkdirSync(OUT_DIR, { recursive: true })
for (const { id, label, base } of THEMES) {
  const colors = buildColors(PALETTES[id])

  // Guard: keys exactly the dsh-TUI Theme set minus deliberately omitted
  // keys, values well-formed (the TUI loader skips bad entries per key).
  const omitted = new Set(['userMessageBackground'])
  delete colors.userMessageBackground
  const keys = Object.keys(colors)
  const expected = THEME_KEYS.filter((k) => !omitted.has(k))
  if (keys.join(',') !== expected.join(',')) {
    const missing = expected.filter((k) => !keys.includes(k))
    const extra = keys.filter((k) => !expected.includes(k))
    throw new Error(`${id}: key mismatch — missing: ${missing}, extra: ${extra}`)
  }
  for (const [key, value] of Object.entries(colors)) {
    if (!HEX_VALUE.test(value)) throw new Error(`${id}: bad value for ${key}: ${value}`)
  }

  const file = join(OUT_DIR, `${id}.json`)
  writeFileSync(
    file,
    `${JSON.stringify(
      { name: id, displayName: label, base, colors },
      null,
      2,
    )}\n`,
    'utf8',
  )
  console.log(`wrote ${file} (${keys.length} keys)`)
}
