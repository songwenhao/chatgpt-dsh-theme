// One-shot generator for lib/client.js: builds the ChatGPT (Proof) token
// table from the source palette and embeds it into the client bundle
// template. Run: node scripts/gen-client.mjs
//
// Palette source: the ChatGPT Desktop "proof" theme, extracted from the
// Windows MSIX package (resources/app.asar, early-bootstrap-*.js theme
// registry): light surface #f5f3ed, ink #2f312d, accent #3d755d (the same
// paper look the ChatGPT settings panel shows as background #F9F9ED /
// foreground #2F312D). The DSH page background lifts the proof surface one
// step to #f9f9ed so the sidebar (#f5f3ed) and raised cards (#fffdf6) read
// as distinct paper layers, matching the ChatGPT app.
//
// Token key set mirrors the light sheet shipped by
// @deepseek-ai/dsh-client-ui-theme in DSH 0.3.0 (149 --dsw-alias-* keys +
// the --shiki-* code palette + the --dsw-odp-* extra accents the surface
// rules reference).
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const hex = (r, g, b) =>
	"#" + [r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("");

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const rgba = (c, a) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;

const WHITE = [255, 255, 255];

/**
 * Proof palette (ChatGPT Desktop, light variant).
 * surface #f5f3ed = page chrome, ink #2f312d = text, accent #3d755d = the
 * muted paper green; the remaining hues stay in the proof register —
 * desaturated, warm-leaning, readable on paper.
 */
const PROOF = {
	surface: [245, 243, 237], // #f5f3ed
	raised: [255, 253, 246], // #fffdf6 — cards / popovers / inputs
	page: [249, 249, 237], // #f9f9ed — the app background the panel shows
	hover: [236, 233, 219], // #ece9db
	active: [227, 224, 205], // #e3e0cd
	ink: [47, 49, 45], // #2f312d
	inkBright: [29, 31, 26], // #1d1f1a
	inkDim: [92, 94, 86], // #5c5e56
	inkFaint: [138, 141, 132], // #8a8d84
	accent: [61, 117, 93], // #3d755d
	accentDeep: [45, 95, 74], // #2d5f4a
	red: [179, 85, 77], // #b3554d
	green: [61, 117, 93], // #3d755d
	yellow: [184, 134, 11], // #b8860b
	orange: [194, 122, 58], // #c27a3a
	blue: [74, 111, 165], // #4a6fa5
	purple: [125, 106, 148], // #7d6a94
	cyan: [74, 138, 138], // #4a8a8a
};

const LIGHT = {
	mask1: "rgba(0, 0, 0, 0.24)",
	mask2: "rgba(0, 0, 0, 0.12)",
	mask3: "rgba(0, 0, 0, 0.48)",
	maskPhoto: "rgba(0, 0, 0, 0.88)",
	skeleton: "rgba(47, 49, 45, 0.06)",
};

function buildTokens() {
	const P = PROOF;
	const S = P.surface;
	const R = P.raised;
	const ink = P.ink;
	// Layer ramp: sidebar sits on the proof surface, cards lift to warm white,
	// overlays nest between them; borders are ink at low alphas.
	const L2 = mix(S, P.hover, 0.35);
	const L3 = mix(S, P.hover, 0.7);
	const M2 = mix(S, P.hover, 0.15); // multi-select / floating / tag
	const M1 = mix(S, R, 0.5); // module platform / elevated
	const SOLID = mix(S, P.hover, 0.28); // hover-solid / toast / citation
	const SEGU = mix(P.page, S, 0.5); // unselected segment / selector / login input
	// ChatGPT-look code surfaces: the proof banner merges into the body and
	// the code block sits on a warm white panel; inline code one step lower.
	const CB = R;
	const INLINE = mix(S, R, 0.55);
	return {
		"--dsw-alias-bg-base": hex(...P.page),
		"--dsw-alias-bg-document-preview": hex(...mix(S, ink, 0.03)),
		"--dsw-alias-bg-document-selection": rgba(P.accent, 0.28),
		"--dsw-alias-bg-presentation-stage": hex(...ink),
		"--dsw-alias-label-document-preview": hex(...P.inkDim),
		"--dsw-alias-bg-layer-1": hex(...S),
		"--dsw-alias-bg-layer-2": hex(...L2),
		"--dsw-alias-bg-layer-3": hex(...L3),
		"--dsw-alias-bg-mask-1": LIGHT.mask1,
		"--dsw-alias-bg-mask-2": LIGHT.mask2,
		"--dsw-alias-bg-mask-3": LIGHT.mask3,
		"--dsw-alias-bg-mask-photo": LIGHT.maskPhoto,
		"--dsw-alias-bg-mask-drop": hex(...P.active) + "b3",
		"--dsw-alias-bg-module-platform": hex(...M1),
		"--dsw-alias-appearance-selected-fill": "var(--dsw-alias-button-ghost-active-fill)",
		"--dsw-alias-appearance-selected-border": hex(...P.inkFaint),
		"--dsw-alias-bg-multi-select": hex(...M2),
		"--dsw-alias-bg-overlay": hex(...mix(S, P.active, 0.45)),
		"--dsw-alias-bg-skeleton": LIGHT.skeleton,
		"--dsw-alias-border-inverted2": "#0000",
		"--dsw-alias-border-inverted": "#0000",
		"--dsw-alias-border-l1": rgba(ink, 0.06),
		"--dsw-alias-border-l2-darkmode-thin": rgba(ink, 0.1),
		"--dsw-alias-border-l2": rgba(ink, 0.1),
		"--dsw-alias-border-l3": rgba(ink, 0.12),
		"--dsw-alias-border-l4": rgba(ink, 0.16),
		"--dsw-alias-border-selected": hex(...P.inkFaint),
		"--dsw-alias-brand-primary-invert": hex(...mix(S, ink, 0.8)),
		"--dsw-alias-brand-primary-new-colorprimary-new-color": hex(...P.accent),
		"--dsw-alias-brand-primary": hex(...P.accent),
		"--dsw-alias-brand-text": hex(...hexToRgb(P.accent) === P.accent ? P.accent : P.accent),
		"--dsw-alias-button-contrast-fill": hex(...mix(S, ink, 0.45)),
		"--dsw-alias-button-elevated-fill": hex(...R),
		"--dsw-alias-button-floating-fill": hex(...R),
		"--dsw-alias-button-floating-hover": hex(...mix(R, P.hover, 0.55)),
		"--dsw-alias-button-ghost-active-border": hex(...P.inkFaint),
		"--dsw-alias-button-ghost-active-fill": hex(...mix(S, P.hover, 0.22)),
		"--dsw-alias-button-ghost-active-hover": hex(...mix(S, P.hover, 0.42)),
		"--dsw-alias-button-info-fill": hex(...P.cyan),
		"--dsw-alias-button-info-hover": hex(...mix(P.cyan, ink, 0.25)),
		"--dsw-chatgpt-accent": hex(...P.accent),
		"--dsw-chatgpt-orange": hex(...P.orange),
		"--dsw-chatgpt-purple": hex(...P.purple),
		"--dsw-chatgpt-blue": hex(...P.blue),
		"--dsw-alias-button-primary-dimmed": hex(...mix(S, P.hover, 0.22)),
		"--dsw-alias-button-primary-fill": hex(...P.accent),
		"--dsw-alias-button-primary-hover": hex(...P.accentDeep),
		"--dsw-alias-button-tool-bar-fill-invisible": rgba(ink, 0.36),
		"--dsw-alias-button-tool-bar-fill": rgba(ink, 0.5),
		"--dsw-alias-button-tool-bar-hover": rgba(ink, 0.6),
		"--dsw-alias-card-fill": hex(...mix(R, S, 0.4)),
		"--dsw-alias-card-fill-hover": hex(...mix(R, P.hover, 0.35)),
		"--dsw-alias-card-tile-fill": "color-mix(in srgb, var(--dsw-static-neutral-00) 50%, transparent)",
		"--dsw-alias-chart-messages": hex(...P.blue),
		"--dsw-alias-chart-system": hex(...P.inkFaint),
		"--dsw-alias-chart-tools": hex(...P.purple),
		"--dsw-alias-hovercard-bg": hex(...mix(S, ink, 0.82)),
		"--dsw-alias-hovercard-label-primary": hex(...R),
		"--dsw-alias-hovercard-label-secondary": hex(...mix(S, P.inkFaint, 0.8)),
		"--dsw-alias-hovercard-label-tertiary": hex(...P.inkFaint),
		"--dsw-alias-hovercard-state-done": hex(...P.purple),
		"--dsw-alias-hovercard-state-error": hex(...P.red),
		"--dsw-alias-illustration-background": hex(...mix(S, P.hover, 0.4)),
		"--dsw-alias-illustration-backing": hex(...mix(S, P.active, 0.5)),
		"--dsw-alias-illustration-detail": hex(...mix(S, P.active, 0.5)),
		"--dsw-alias-illustration-inset": "var(--dsw-alias-illustration-surface)",
		"--dsw-alias-illustration-shadow": "var(--dsw-alias-illustration-surface)",
		"--dsw-alias-illustration-surface": hex(...mix(S, P.hover, 0.25)),
		"--dsw-alias-interactive-bg-active": rgba(P.accent, 0.1),
		"--dsw-alias-interactive-bg-hover-accent": rgba(P.accent, 0.14),
		"--dsw-alias-interactive-bg-hover-danger": rgba(P.red, 0.05),
		"--dsw-alias-interactive-bg-hover-solid": hex(...SOLID),
		"--dsw-alias-interactive-bg-hover": rgba(ink, 0.06),
		"--dsw-alias-json-tree-hover": rgba(ink, 0.04),
		"--dsw-alias-json-tree-icon": hex(...P.inkDim),
		"--dsw-alias-json-tree-keyword": hex(...P.accentDeep),
		"--dsw-alias-json-tree-number": hex(...P.accentDeep),
		"--dsw-alias-json-tree-property": hex(...P.purple),
		"--dsw-alias-json-tree-punctuation": hex(...ink),
		"--dsw-alias-json-tree-string": hex(...P.red),
		"--dsw-alias-label-caption": hex(...P.inkFaint),
		"--dsw-alias-label-deep-diving": "color-mix(in srgb, var(--dsw-static-deepseek-500) 70%, var(--dsw-static-blue-950))",
		"--dsw-alias-label-deep-diving-shimmer": "color-mix(in srgb, var(--dsw-static-deepseek-500) 30%, var(--dsw-static-blue-950))",
		"--dsw-alias-label-dimmed": hex(...P.inkFaint),
		"--dsw-alias-label-on-color": hex(...R),
		"--dsw-alias-label-primary-bluish": hex(...mix(P.ink, P.blue, 0.2)),
		"--dsw-alias-label-primary-dimmed": hex(...mix(S, ink, 0.9)),
		"--dsw-alias-label-primary-foreground": hex(...R),
		"--dsw-alias-label-primary-inverted": hex(...R),
		"--dsw-alias-label-primary": hex(...ink),
		"--dsw-alias-label-secondary": hex(...mix(ink, P.inkFaint, 0.55)),
		"--dsw-alias-label-shimmer": "color-mix(in srgb, var(--dsw-static-neutral-1000) 30%, transparent)",
		"--dsw-alias-label-tertiary": hex(...P.inkDim),
		"--dsw-alias-menu-icon": hex(...mix(S, ink, 0.55)),
		"--dsw-alias-link": hex(...P.accent),
		"--dsw-alias-markdown-citation": hex(...SOLID),
		"--dsw-alias-markdown-code-block-banner": hex(...CB),
		"--dsw-alias-markdown-code-block": hex(...CB),
		"--dsw-alias-markdown-code-segment-selected": hex(...R),
		"--dsw-alias-markdown-code-segment-unselected": hex(...SEGU),
		"--dsw-alias-markdown-inline-code": hex(...INLINE),
		"--dsw-alias-markdown-placeholder": hex(...M1),
		"--dsw-alias-markdown-tag": hex(...M2),
		"--dsw-alias-scrollbar-bg-l1": hex(...mix(S, P.hover, 0.45)),
		"--dsw-alias-scrollbar-bg-l2": hex(...mix(S, P.hover, 0.45)),
		"--dsw-alias-scrollbar-hover-l1": hex(...mix(S, P.active, 0.5)),
		"--dsw-alias-scrollbar-hover-l2": hex(...mix(S, P.active, 0.5)),
		"--dsw-alias-state-business-primary": hex(...P.accent),
		"--dsw-alias-state-business-tertiary": hex(...mix(S, P.accent, 0.12)),
		"--dsw-alias-code-diff-added": "rgba(61, 117, 93, 0.08)",
		"--dsw-alias-code-diff-deleted": "rgba(179, 85, 77, 0.08)",
		"--dsw-alias-file-diff-added-bg": hex(...mix(R, P.accent, 0.12)),
		"--dsw-alias-file-diff-added-gutter": hex(...mix(R, P.accent, 0.07)),
		"--dsw-alias-file-diff-added-marker": hex(...P.accent),
		"--dsw-alias-file-diff-deleted-bg": hex(...mix(R, P.red, 0.12)),
		"--dsw-alias-file-diff-deleted-gutter": hex(...mix(R, P.red, 0.07)),
		"--dsw-alias-file-diff-deleted-marker": hex(...P.red),
		"--dsw-alias-state-done-primary": hex(...P.purple),
		"--dsw-alias-state-error-primary": hex(...P.red),
		"--dsw-alias-state-error-secondary": hex(...mix(P.red, WHITE, 0.25)),
		"--dsw-alias-state-idle-primary": hex(...mix(S, P.inkFaint, 0.6)),
		"--dsw-alias-state-success-primary": hex(...P.green),
		"--dsw-alias-state-success-secondary": hex(...mix(P.green, WHITE, 0.3)),
		"--dsw-alias-state-success-tertiary": hex(...mix(S, P.green, 0.14)),
		"--dsw-alias-state-warn-label": hex(...mix(P.yellow, ink, 0.2)),
		"--dsw-alias-state-warn-primary": hex(...P.yellow),
		"--dsw-alias-state-warn-secondary": hex(...mix(P.yellow, WHITE, 0.25)),
		"--dsw-alias-state-warn-tertiary": hex(...mix(S, P.yellow, 0.14)),
		"--dsw-alias-switch-thumb": hex(...R),
		"--dsw-alias-toast-action": hex(...P.accent),
		"--dsw-alias-toast-bg": hex(...mix(S, ink, 0.82)),
		"--dsw-alias-toast-label": hex(...R),
		"--dsw-alias-tooltip-bg": hex(...mix(S, ink, 0.82)),
		"--dsw-alias-tooltip-key-bg": "color-mix(in srgb, var(--dsw-alias-tooltip-bg), white 18%)",
		"--dsw-alias-tooltip-label": hex(...R),
		"--dsw-alias-trajectory-accent": hex(...P.blue),
		"--dsw-alias-turn-trigger-bg": "var(--dsw-alias-markdown-code-block)",
		"--dsw-alias-turn-trigger-bg-hover": "var(--dsw-alias-interactive-bg-hover)",
		"--dsw-specific-bubble-highlight": hex(...mix(S, P.accent, 0.14)),
		"--dsw-specific-bubble": hex(...mix(S, P.accent, 0.07)),
		"--dsw-specific-file-upload-track": "rgba(47, 49, 45, 0.08)",
		"--dsw-specific-guide-hero": hex(...mix(S, P.active, 0.55)),
		"--dsw-specific-sidebar-right-flash": hex(...P.accent),
		"--dsw-specific-input-major": hex(...R),
		"--dsw-specific-login-input": hex(...mix(S, R, 0.7)),
		"--dsw-menu-surface-fill": hex(...R) + "b3",
		"--dsw-alias-menu-group-header-fill": hex(...mix(R, S, 0.3)) + "f0",
		"--dsw-specific-menu": "var(--dsw-menu-surface-fill)",
		"--dsw-specific-selector": hex(...M2),
		"--dsw-specific-sidebar-fill": hex(...mix(S, P.hover, 0.12)),
		"--dsw-specific-sidebar-nav-item-active-accent": hex(...mix(S, P.accent, 0.14)),
		"--dsw-specific-sidebar-nav-item-active": hex(...mix(S, P.hover, 0.22)),
		"--dsw-specific-tip": hex(...M2),
		// Proof paper-green code palette (the proof register's own shiki sheet):
		// keyword deep green, string leaf, literal orange, function blue,
		// variable purple, comment warm gray — readable on the raised panel.
		"--shiki-foreground": hex(...mix(ink, R, 0.15)),
		"--shiki-background": hex(...CB),
		"--shiki-token-constant": hex(...P.orange),
		"--shiki-token-string": hex(...mix(P.green, P.accentDeep, 0.3)),
		"--shiki-token-comment": hex(...P.inkFaint),
		"--shiki-token-keyword": hex(...P.accentDeep),
		"--shiki-token-parameter": hex(...P.purple),
		"--shiki-token-function": hex(...P.blue),
		"--shiki-token-string-expression": hex(...mix(P.green, P.accentDeep, 0.3)),
		"--shiki-token-punctuation": hex(...mix(ink, P.inkFaint, 0.6)),
		"--shiki-token-link": hex(...P.blue),
	};
}

function hexToRgb(h) {
	return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
}

const THEME = { id: "chatgpt-proof", colorScheme: "light", tokens: buildTokens() };

function tokensBlock() {
	const theme = THEME;
	const out = [];
	out.push(`\t\t{\n\t\t\tid: "${theme.id}",\n\t\t\tcolorScheme: "${theme.colorScheme}",\n\t\t\ttokens: {`);
	for (const [key, value] of Object.entries(theme.tokens)) {
		out.push(`\t\t\t\t"${key}": "${value}",`);
	}
	out.push(`\t\t\t}\n\t\t}`);
	return out.join("\n");
}

const CLIENT_TEMPLATE = `// chatgpt-dsh-theme — browser half (client plugin bundle).
//
// Loaded by dsh-client-modules at /plugins/chatgpt-dsh-theme/client.js and
// executed through the vendored cordis Loader's lazy-CJS module table
// (window.__ModuleLoader__.load). The factory body is plain CJS with
// require() resolved against the shell's module table — the same shape the
// shipped ui-* packages' tsdown bundles emit.
//
// Persistence note: the chosen theme is stored in localStorage. DSH's Host
// settings wire only exposes an allowlisted set of namespaces to browser
// clients (dsh-host-apiproxy's WEB_SETTINGS_NAMESPACES), so a third-party
// namespace would answer "settings-not-exposed"; the product itself keeps
// remote browser preferences process-local, and localStorage matches that
// boundary for a visual preference while surviving reloads on the same
// origin.
//
// Token tables are generated by scripts/gen-client.mjs from the ChatGPT
// Desktop "proof" palette (extracted from the Windows MSIX package); the
// key set mirrors the light sheet shipped by
// @deepseek-ai/dsh-client-ui-theme.
window.__ModuleLoader__.load({
	id: "chatgpt-dsh-theme",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react_jsx_runtime = require("react/jsx-runtime");
		let _react = require("react");

		//#region chatgpt-dsh-theme: definitions
		/** The settings row's locale namespace. */
		const SETTINGS_NS = "settings.chatgpt";
		/** localStorage key holding the selected theme id. */
		const STORAGE_KEY = "chatgpt-dsh-theme:theme";
		/** localStorage key remembering the last built-in preference. */
		const RESTORE_KEY = "chatgpt-dsh-theme:restore";
		/** Sentinel meaning "no custom theme — follow the built-in appearance". */
		const DEFAULT_THEME = "system";

		/**
		 * The curated theme. A third-party theme for the built-in ThemeRuntime:
		 * an id, the base palette it builds on (colorScheme drives
		 * body[data-ds-dark-theme]), and token overrides applied as inline
		 * custom properties on <body> by ui-layout's ThemePresenter. Values are
		 * concrete colors (no var() indirection); the --shiki-* entries restore
		 * the proof paper-green code palette in markdown code blocks.
		 */
		const THEMES = [
__TOKENS__
		];

		/**
		 * Simplified Chinese dictionary (the key-set source of truth). Theme
		 * labels live under "theme.<id>" so the picker cards derive their key
		 * directly from the theme id — no id→key mapping to keep in sync.
		 */
		const zh = {
			"theme.title": "ChatGPT 主题",
			"theme.default": "默认",
			"theme.chatgpt-proof": "ChatGPT 暖纸色"
		};

		/** English dictionary, checked complete against the zh key set. */
		const en = {
			"theme.title": "ChatGPT themes",
			"theme.default": "Default",
			"theme.chatgpt-proof": "ChatGPT Paper Light"
		};
		//#endregion

		//#region chatgpt-dsh-theme: persistence
		/** Read a localStorage string value (null on absence or error). */
		function readStorage(key) {
			try {
				const value = window.localStorage.getItem(key);
				return typeof value === "string" ? value : null;
			} catch {
				return null;
			}
		}

		/** Write (or remove with null) a localStorage value. */
		function writeStorage(key, value) {
			try {
				if (value === null) window.localStorage.removeItem(key);
				else window.localStorage.setItem(key, value);
			} catch {
				// storage unavailable / quota — the preference stays process-local
			}
		}

		/** Saved theme id (may be unknown/absent). */
		function readSavedTheme() {
			return readStorage(STORAGE_KEY);
		}

		/** Persist a theme choice; DEFAULT_THEME clears the stored value. */
		function writeSavedTheme(id) {
			writeStorage(STORAGE_KEY, id === DEFAULT_THEME ? null : id);
		}

		/**
		 * Remember a built-in preference (system/light/dark) whenever the
		 * runtime is not on one of our themes, so turning the theme off
		 * hands the user back exactly what they had before the plugin —
		 * instead of dropping them onto "system".
		 */
		function rememberBuiltinPreference(preference) {
			if (THEMES.some((themeDefinition) => themeDefinition.id === preference)) return;
			if (preference === "light" || preference === "dark" || preference === DEFAULT_THEME) {
				writeStorage(RESTORE_KEY, preference);
			}
		}

		/** The preference to restore when turning the theme off (default: system). */
		function readRestoredPreference() {
			const raw = readStorage(RESTORE_KEY);
			return raw === "light" || raw === "dark" ? raw : DEFAULT_THEME;
		}
		//#endregion

		//#region chatgpt-dsh-theme: settings row subscription
		/**
		 * Theme row subscription: the row reads the live theme preference
		 * through _react.useSyncExternalStore, so the plugin only owns a
		 * listener set it pokes on theme/change. Since DSH 0.1.2 the frozen
		 * module table has no dsh-client-runtime (its slots role moved to
		 * dsh-client-ui-renderer), so nothing in this bundle may require()
		 * that package — snapshot stores are plugin-owned here.
		 */
		const themeListeners = new Set();
		function emitTheme() {
			for (const listener of [...themeListeners]) listener();
		}
		//#endregion

		//#region chatgpt-dsh-theme: settings row
		/** Inline style sheet for the row (kept dependency-free). */
		const styles = {
			group: {
				borderBottom: "1px solid var(--dsw-alias-border-l2)",
				display: "flex",
				flexDirection: "column",
				gap: "10px",
				padding: "16px 0"
			},
			title: {
				color: "var(--dsw-alias-label-primary)",
				fontSize: "14px",
				fontWeight: 400,
				lineHeight: "22px"
			},
			grid: {
				display: "flex",
				flexWrap: "wrap",
				gap: "10px"
			},
			card: {
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				gap: "6px",
				width: "96px",
				padding: "3px",
				borderRadius: "10px",
				// Longhands, not the border shorthand: React removes borderColor
				// on deselect, and with the shorthand gone too the remaining
				// width/style fall back to currentColor (black/white border).
				borderWidth: "2px",
				borderStyle: "solid",
				borderColor: "transparent",
				background: "transparent",
				cursor: "pointer",
				font: "inherit",
				boxSizing: "border-box"
			},
			cardSelected: {
				borderColor: "var(--dsw-alias-brand-primary)",
				background: "var(--dsw-alias-interactive-bg-hover)"
			},
			cardLabel: {
				color: "var(--dsw-alias-label-secondary)",
				fontSize: "12px",
				lineHeight: "16px",
				// wrap, don't clip: the flavor name outgrows the 96px card
				whiteSpace: "normal",
				overflowWrap: "break-word"
			},
			cardLabelSelected: {
				color: "var(--dsw-alias-label-primary)"
			},
			swatch: {
				width: "100%",
				height: "52px",
				borderRadius: "8px",
				boxSizing: "border-box",
				padding: "8px",
				display: "flex",
				flexDirection: "column",
				justifyContent: "center",
				gap: "6px"
			},
			swatchLine: {
				height: "7px",
				borderRadius: "4px"
			},
			defaultSwatch: {
				width: "100%",
				height: "52px",
				borderRadius: "8px",
				boxSizing: "border-box",
				display: "flex",
				overflow: "hidden",
				border: "1px solid var(--dsw-alias-border-l2)"
			}
		};

		/** Mini palette preview driven by the theme's token table. The
		 *  background must be bg-base and the first line the sidebar fill:
		 *  those are the tokens that set the paper look apart from the
		 *  built-in neutral light. */
		function ThemeSwatch({ tokens }) {
			return (0, react_jsx_runtime.jsxs)("div", {
				style: {
					...styles.swatch,
					background: tokens["--dsw-alias-bg-base"],
					border: "1px solid " + tokens["--dsw-alias-border-l2"]
				},
				children: [
					(0, react_jsx_runtime.jsx)("div", {
						style: {
							...styles.swatchLine,
							width: "70%",
							background: tokens["--dsw-specific-sidebar-fill"]
						}
					}),
					(0, react_jsx_runtime.jsx)("div", {
						style: {
							...styles.swatchLine,
							width: "45%",
							background: tokens["--dsw-alias-brand-primary"]
						}
					}),
					(0, react_jsx_runtime.jsx)("div", {
						style: {
							...styles.swatchLine,
							width: "55%",
							background: tokens["--dsw-alias-label-primary"],
							opacity: 0.85
						}
					})
				]
			});
		}

		/** "Default" chip: follow the built-in appearance (light + dark halves). */
		function DefaultSwatch() {
			return (0, react_jsx_runtime.jsxs)("div", {
				style: styles.defaultSwatch,
				children: [
					(0, react_jsx_runtime.jsx)("div", { style: { flex: 1, background: "#ffffff" } }),
					(0, react_jsx_runtime.jsx)("div", { style: { flex: 1, background: "#151517" } })
				]
			});
		}

		/** One selectable theme card. */
		function ThemeCard({ theme, selected, onSelect, t }) {
			return (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onSelect,
				"aria-pressed": selected,
				style: {
					...styles.card,
					...(selected ? styles.cardSelected : {})
				},
				children: [
					(0, react_jsx_runtime.jsx)(ThemeSwatch, { tokens: theme.tokens }),
					(0, react_jsx_runtime.jsx)("span", {
						style: {
							...styles.cardLabel,
							...(selected ? styles.cardLabelSelected : {})
						},
						children: t("theme." + theme.id)
					})
				]
			});
		}

		/**
		 * Theme picker row registered into the Settings → General item slot,
		 * right after the built-in Appearance row: title + a "Default" chip and
		 * one swatch card per curated theme.
		 */
		function ThemeRow({ t, setTheme, getTheme, subscribeTheme }) {
			const theme = _react.useSyncExternalStore(subscribeTheme, getTheme);
			const selected = THEMES.some((candidate) => candidate.id === theme) ? theme : null;
			return (0, react_jsx_runtime.jsxs)("div", {
				style: styles.group,
				children: [
					(0, react_jsx_runtime.jsx)("div", {
						style: styles.title,
						children: t("theme.title")
					}),
					(0, react_jsx_runtime.jsxs)("div", {
						style: styles.grid,
						children: [
							(0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setTheme(DEFAULT_THEME),
								"aria-pressed": selected === null,
								style: {
									...styles.card,
									...(selected === null ? styles.cardSelected : {})
								},
								children: [
									(0, react_jsx_runtime.jsx)(DefaultSwatch, {}),
									(0, react_jsx_runtime.jsx)("span", {
										style: {
											...styles.cardLabel,
											...(selected === null ? styles.cardLabelSelected : {})
										},
										children: t("theme.default")
									})
								]
							}),
							THEMES.map((themeDefinition) => (0, react_jsx_runtime.jsx)(ThemeCard, {
								theme: themeDefinition,
								selected: selected === themeDefinition.id,
								onSelect: () => setTheme(themeDefinition.id),
								t
							}, themeDefinition.id))
						]
					})
				]
			});
		}
		//#endregion

		//#region chatgpt-dsh-theme: client plugin body
		/**
		 * Required services: theme runtime (registration and switching), the
		 * settings slot and locale (the picker row). Persistence is
		 * localStorage, so no settings transport is needed.
		 */
		const inject = [
			"slots",
			"locale",
			"theme"
		];

		/**
		 * Client plugin body: register the theme into the theme runtime,
		 * restore the saved theme, keep the row store in sync with
		 * theme/change, and register the picker row into Settings → General.
		 * @param ctx - client cordis context.
		 */
		function apply(ctx) {
			const disposers = THEMES.map((themeDefinition) => ctx.theme.register(themeDefinition));
			ctx.effect(() => () => {
				for (const dispose of disposers) dispose();
			}, "chatgpt-dsh-theme: theme registration");

			// Component-level color accents, mirroring onedark-dsh-theme: tool
			// call labels, timestamps, sidebar hovers, homepage gradient and
			// more. Selectors are boosted with :not(#dsh-chatgpt) to out-rank
			// the shipped ui-* sheets (injected after ours at equal
			// specificity), and the whole sheet mounts only while our theme is
			// active — the Default preference stays pixel-identical. Class
			// hashes verified against DSH 0.3.0 (dsh-client-ui-chat 2026-12-15).
			const boost = (selector) =>
				selector.split(",").map((part) => \`\${part.trim()}:not(#dsh-chatgpt)\`).join(",");
			const SURFACE_RULES = [
				[
					'button[class$="_add"][aria-haspopup="listbox"]',
					'  color: var(--dsw-chatgpt-cyan, var(--dsw-alias-brand-primary));'
				],
				[
					'[class$="_refChip"]',
					'  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, transparent);'
				],
				[
					'[class$="_thinkBody"]',
					'  color: color-mix(in srgb, var(--dsw-chatgpt-orange) 72%, var(--dsw-alias-label-tertiary));'
				],
				[
					'[class$="VJlF5q_title"]',
					'  color: var(--dsw-chatgpt-orange);'
				],
				[
					'[class$="hKdVjq_summary"]',
					'  color: color-mix(in srgb, var(--dsw-chatgpt-cyan) 55%, var(--dsw-alias-label-tertiary));'
				],
				[
					'[class$="_1KfHza_timeStart"]',
					'  color: var(--dsw-chatgpt-purple);'
				],
				[
					'[class$="AhNOcG_infostring"]',
					[
						'  display: inline-block;',
						'  background: rgba(47, 49, 45, 0.05);',
						'  border-radius: 6px;',
						'  padding: 2px 8px;',
						'  font-size: 12px;',
						'  color: var(--dsw-alias-label-secondary);'
					].join('\\n')
				],
				[
					'pre',
					'  border-radius: 12px;'
				],
				[
					'[class*="_copyButton"]:hover',
					'  color: var(--dsw-alias-brand-primary);'
				],
				[
					'[class$="GAkraW_hoverTitle"]',
					'  color: var(--dsw-alias-brand-primary);'
				],
				[
					'[class$="wnFoaW_hoverTitle"]',
					'  color: var(--dsw-alias-brand-primary);'
				],
				[
					'[class$="wnFoaW_hoverTime"]',
					'  color: var(--dsw-chatgpt-purple);'
				],
				[
					'[class~="wtg9ga_newSessionLabel"]:hover',
					'  color: var(--dsw-alias-brand-primary);'
				],
				[
					'[class~="wtg9ga_iconButton"]:hover, [class~="hc2fJa_iconButton"]:hover, [class~="GAkraW_iconButton"]:hover, [class~="GAkraW_searchButton"]:hover',
					'  color: var(--dsw-alias-brand-primary);'
				],
				[
					'[class$="_9r0rkG_triggerLabel"]:hover, [class$="_9r0rkG_triggerEffort"]:hover',
					'  color: var(--dsw-alias-brand-primary);'
				],
				[
					'[class$="_9r0rkG_option"]:hover:not(:disabled)',
					'  color: var(--dsw-alias-brand-primary);'
				],
				[
					'[class$="_1h1PMq_statusText"]',
					'  color: color-mix(in srgb, var(--dsw-chatgpt-cyan) 55%, var(--dsw-alias-label-tertiary));'
				]
			].map(([selector, body]) => \`\${boost(selector)} {\\n\${body}\\n}\`).join("\\n")
				// ::before must stay out of boost(): a pseudo-element has to end
				// its selector, so :not() appended after it would invalidate the
				// rule. Nothing else defines this rule — no boost needed.
				+ '\\n[class$="AhNOcG_infostring"]::before {\\n  content: "</>";\\n  margin-right: 6px;\\n  opacity: 0.65;\\n  font-family: var(--ds-font-family-code);\\n}\\n';
			const style = document.createElement("style");
			style.textContent = SURFACE_RULES;
			const syncSurfaceTint = () => {
				const active = THEMES.some((themeDefinition) => themeDefinition.id === ctx.theme.getTheme().preference);
				if (active && !style.isConnected) document.head.appendChild(style);
				if (!active && style.isConnected) style.remove();
			};
			syncSurfaceTint();
			ctx.on("theme/change", syncSurfaceTint);
			ctx.effect(() => () => {
				style.remove();
			}, "chatgpt-dsh-theme: surface tint lifecycle");

			// Restore the saved theme. The ThemeService adopts its durable
			// built-in preference from the Host settings scope asynchronously
			// after boot, and re-adopts it on every settings-document reload
			// — switching a model rewrites the settings doc and clobbers our
			// third-party preference back to the document's value ("system"
			// when never written, or a persisted light/dark). So instead of
			// a one-shot boot window, defend on every theme/change.
			//
			// The one seam that tells "the user clicked light/dark in the
			// Appearance row THIS session" apart from "adopt() copied the
			// settings document at boot/reload" is the setTheme wrapper:
			// adopt() writes the runtime preference directly and never goes
			// through setTheme. A built-in preference only wins while it
			// matches a live explicit pick; values adopted from the document
			// (livePick null) are stale for us — the theme row choice is
			// newer than the document's light/dark — so the theme is
			// re-applied then. Picking a theme clears the record.
			let liveBuiltinPick = null;
			const originalSetTheme = ctx.theme.setTheme;
			ctx.theme.setTheme = (id) => {
				liveBuiltinPick = id === "light" || id === "dark" || id === DEFAULT_THEME ? id : null;
				originalSetTheme.call(ctx.theme, id);
			};
			const reassertSaved = () => {
				const current = ctx.theme.getTheme().preference;
				if ((current === "light" || current === "dark") && current === liveBuiltinPick) return;
				const latest = readSavedTheme();
				if (typeof latest === "string" && latest !== DEFAULT_THEME && THEMES.some((themeDefinition) => themeDefinition.id === latest)) {
					ctx.theme.setTheme(latest);
				}
			};
			reassertSaved();

			// Durable two-layer persistence: localStorage is the instant
			// layer, the host's chatgpt-state.json (under $DSH_HOME)
			// survives Desktop's per-launch port churn where localStorage
			// always starts empty. Hydrate once at boot when localStorage
			// has no choice, then debounce-flush every change to the file.
			const STATE_ROUTE = "/chatgpt/state";
			let stateTimer = null;
			const flushState = () => {
				const saved = readSavedTheme();
				fetch(STATE_ROUTE, {
					method: "PUT",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({ version: 1, theme: saved })
				}).catch(() => {
					// best-effort; localStorage still holds the choice
				});
			};
			const scheduleFlush = () => {
				if (stateTimer !== null) clearTimeout(stateTimer);
				stateTimer = setTimeout(() => {
					stateTimer = null;
					flushState();
				}, 300);
			};
			const hydrateFromFile = async () => {
				if (readSavedTheme() !== null) return;
				try {
					const response = await fetch(STATE_ROUTE);
					if (!response.ok) return;
					const state = await response.json();
					const theme = state && typeof state.theme === "string" && THEMES.some((themeDefinition) => themeDefinition.id === state.theme) ? state.theme : null;
					if (theme !== null) {
						writeSavedTheme(theme);
						if (ctx.theme.getTheme().preference === DEFAULT_THEME) ctx.theme.setTheme(theme);
					}
				} catch {
					// route absent (older host) — localStorage-only mode
				}
			};
			hydrateFromFile();

			ctx.on("theme/change", (snapshot) => {
				emitTheme();
				const pref = snapshot.preference;
				// Record the built-in preference on every non-theme
				// observation (boot, adopt() reloads, explicit Appearance
				// changes) BEFORE any re-assert, so turning the theme off
				// can hand the user back exactly what they had.
				rememberBuiltinPreference(pref);
				// If the preference moved to another plugin's third-party theme,
				// drop our stored choice so only the last-picked plugin restores
				// at boot (both plugins must implement this convention).
				if (pref !== DEFAULT_THEME && pref !== "light" && pref !== "dark" && !THEMES.some((themeDefinition) => themeDefinition.id === pref)) {
					writeSavedTheme(DEFAULT_THEME);
				}
				// Re-assert from a fresh task: a re-entrant setTheme inside the
				// dispatch is missed by other subscribers (ui-layout's
				// ThemePresenter), so the restored theme would never reach the DOM.
				scheduleFlush();
				setTimeout(() => {
					reassertSaved();
				}, 0);
			});

			ctx.effect(() => ctx.locale.register(SETTINGS_NS, {
				zh,
				en
			}), "chatgpt-dsh-theme: settings row dictionaries");

			const themeInjected = () => ({
				setTheme: (id) => {
					// persist first: setTheme publishes a synchronous
					// theme/change, so the re-assert handler must already
					// see the new saved value (otherwise toggling back to
					// the default re-applies the old theme)
					writeSavedTheme(id);
					// turning the theme off restores the user's last
					// built-in preference instead of forcing "system"
					ctx.theme.setTheme(id === DEFAULT_THEME ? readRestoredPreference() : id);
					scheduleFlush();
				},
				getTheme: () => ctx.theme.getTheme().preference,
				subscribeTheme: (listener) => {
					themeListeners.add(listener);
					return () => {
						themeListeners.delete(listener);
					};
				}
			});
			ctx.slots.inject("settings.general.item", () => ctx.slots.register({
				name: "settings.general.item",
				id: "chatgpt",
				order: 21,
				locale: SETTINGS_NS,
				inject: themeInjected
			}, ThemeRow));

			ctx.effect(() => () => {
				if (stateTimer !== null) clearTimeout(stateTimer);
				// undo the setTheme wrapper so a stopped plugin leaves the
				// runtime as it found it
				ctx.theme.setTheme = originalSetTheme;
			}, "chatgpt-dsh-theme: state flush timer");
		}
		//#endregion

		exports.SETTINGS_NS = SETTINGS_NS;
		exports.THEMES = THEMES;
		exports.DEFAULT_THEME = DEFAULT_THEME;
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
`;

writeFileSync(join(root, "lib/client.js"), CLIENT_TEMPLATE.replace("__TOKENS__", tokensBlock()));
console.log("wrote lib/client.js");
