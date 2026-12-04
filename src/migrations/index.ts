import * as migration_20261029_141541 from './20261029_141541';
import * as migration_20261118_180953 from './20261118_180953';
import * as migration_20261204_142302 from './20261204_142302';
import * as migration_20261204_181345 from './20261204_181345';

export const migrations = [
  {
    up: migration_20261029_141541.up,
    down: migration_20261029_141541.down,
    name: '20261029_141541',
  },
  {
    up: migration_20261118_180953.up,
    down: migration_20261118_180953.down,
    name: '20261118_180953',
  },
  {
    up: migration_20261204_142302.up,
    down: migration_20261204_142302.down,
    name: '20261204_142302',
  },
  {
    up: migration_20261204_181345.up,
    down: migration_20261204_181345.down,
    name: '20261204_181345'
  },
];
