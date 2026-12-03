export const AGENTS = ['npm', 'yarn', 'pnpm', 'bun', 'deno', 'nub', 'aube'] as const;
export type AgentName = (typeof AGENTS)[number];

export interface DetectResult {
  /**
   * Agent name without the specifier.
   *
   * Can be `npm`, `yarn`, `pnpm`, `bun`, `deno`, `nub`, or `aube`.
   */
  name: AgentName;

  /**
   * Version or version range of the agent, read from the `packageManager` or
   * `devEngines.packageManager` field in package.json, or from the user agent.
   */
  version?: string;
}

// the order here matters, more specific one comes first
export const LOCK_FILES: Record<string, AgentName> = {
  'aube-lock.yaml': 'aube',
  'aube-workspace.yaml': 'aube',
  'bun.lock': 'bun',
  'bun.lockb': 'bun',
  'deno.lock': 'deno',
  'nub.lock': 'nub',
  'pnpm-lock.yaml': 'pnpm',
  'pnpm-workspace.yaml': 'pnpm',
  'yarn.lock': 'yarn',
  'package-lock.json': 'npm',
  'npm-shrinkwrap.json': 'npm',
};
