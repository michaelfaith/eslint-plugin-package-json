import type { KnipConfiguration } from 'knip';

import config from './knip.config.ts';

const strictConfig: KnipConfiguration = {
  ...config,
  astro: false,
  // Not used by any rules yet. Remove once a rule that uses it has been migrated.
  ignoreFiles: ['src/utils/fixRemoveNode.ts'],
};

export default strictConfig;
