#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/628a0d435da95544dddb6d31e7f663f218ca3df04e1c82bb4562b65e99599037/contract';
import endContract from '../../snapshots/628a0d435da95544dddb6d31e7f663f218ca3df04e1c82bb4562b65e99599037/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/e0048ddf0696bd290225e4e49b638e49ce24d69fbd00bb2706856fc2054f7ddf/contract';
import startContract from '../../snapshots/e0048ddf0696bd290225e4e49b638e49ce24d69fbd00bb2706856fc2054f7ddf/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.setDefault({
        schema: 'public',
        table: 'Reading',
        column: col('updatedAt', 'timestamptz(3)', {
          default: fn(sql`now()`),
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.setDefault({
        schema: 'public',
        table: 'User',
        column: col('updatedAt', 'timestamptz(3)', {
          default: fn(sql`now()`),
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
