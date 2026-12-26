import type { KnipConfiguration } from 'knip';

import config from './knip.config.ts';

const strictConfig: KnipConfiguration = {
  ...config,
  astro: false,
};

export default strictConfig;
