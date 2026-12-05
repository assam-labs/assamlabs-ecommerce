import * as migration_20261029_141541 from './20261029_141541';
import * as migration_20261118_180953 from './20261118_180953';
import * as migration_20261204_142302 from './20261204_142302';
import * as migration_20261204_181345 from './20261204_181345';
import * as migration_20261205_062237 from './20261205_062237';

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
    name: '20261204_181345',
  },
  {
    up: migration_20261205_062237.up,
    down: migration_20261205_062237.down,
    name: '20261205_062237'
  },
];
