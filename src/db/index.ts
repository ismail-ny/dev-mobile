import AsyncStorage from '@react-native-async-storage/async-storage';
import { openDatabaseAsync } from 'expo-sqlite';
import { createRepo, type Sql } from './repo';
import type { Row } from './rows';

/** Android et iPhone : SQLite. Sur le web, Metro prend index.web.ts à la place. */
async function connect(): Promise<Sql> {
  const db = await openDatabaseAsync('fittrack.db');
  return {
    exec: (sql) => db.execAsync(sql),
    run: async (sql, args) => { await db.runAsync(sql, args); },
    all: (sql, args) => db.getAllAsync<Row>(sql, args),
    tx: (job) => db.withTransactionAsync(job),
    close: () => db.closeAsync(),
  };
}
export const backend = createRepo(connect, AsyncStorage);
