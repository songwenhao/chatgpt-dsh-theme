/**
 * chatgpt-dsh-theme client half types: the curated theme, the settings row,
 * and the client plugin body.
 */
import type { Context } from "@deepseek-ai/cordis";
import type { ThemeDefinition } from "@deepseek-ai/dsh-client-ui-theme/client";

/** The selectable theme (a registered third-party theme). */
export declare const THEMES: readonly ThemeDefinition[];

/** The settings row's locale namespace. */
export declare const SETTINGS_NS: "settings.chatgpt";

/** Sentinel meaning "no custom theme". */
export declare const DEFAULT_THEME: "system";

/** Required services (cordis fiber inject). */
export declare const inject: string[];

/** Client plugin body: register the theme, restore the saved choice, mount the picker row. */
export declare function apply(ctx: Context): void;
