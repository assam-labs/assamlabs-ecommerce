import * as migration_20261029_141541 from './20261029_141541';
import * as migration_20261118_180953 from './20261118_180953';

export const migrations = [
  {
    up: migration_20261029_141541.up,
    down: migration_20261029_141541.down,
    name: '20261029_141541',
  },
  {
    up: migration_20261118_180953.up,
    down: migration_20261118_180953.down,
    name: '20261118_180953'
  },
];
