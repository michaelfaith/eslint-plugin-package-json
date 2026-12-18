import type { PluginSettings } from './createRule.ts';
import { plugin } from './plugin.ts';

export type { Plugin } from './plugin.ts';

/** @deprecated use `PluginSettings` instead. */
export type PackageJsonPluginSettings = PluginSettings;
export type { PluginSettings };

export const configs = plugin.configs;
export const rules = plugin.rules;

export default plugin;
