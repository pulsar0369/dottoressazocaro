import * as migration_20261218_114817_initial from './20261218_114817_initial';
import * as migration_20261218_190338_blob_object_key from './20261218_190338_blob_object_key';

export const migrations = [
  {
    up: migration_20261218_114817_initial.up,
    down: migration_20261218_114817_initial.down,
    name: '20261218_114817_initial',
  },
  {
    up: migration_20261218_190338_blob_object_key.up,
    down: migration_20261218_190338_blob_object_key.down,
    name: '20261218_190338_blob_object_key'
  },
];
