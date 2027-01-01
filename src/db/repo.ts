import { CHALLENGES, PEOPLE } from '../data/community';
import { initial, type State } from '../state';
import { revive, stateKey, PREFIX, type Storage } from './legacy';
import { allCols, diff, fingerprint, rowsOf, SPECS, toState, type Cell, type Row, type Rows } from './rows';
import { MIGRATIONS } from './schema';
import { CopyError, type Backend } from './types';

/** Le strict nécessaire d'une base SQLite. Les valeurs passent toujours par `args` (paramètres ?). */
export type Sql = {
  exec: (sql: string) => Promise<void>;
  run: (sql: string, args: Cell[]) => Promise<void>;
  all: (sql: string, args: Cell[]) => Promise<Row[]>;
  tx: (job: () => Promise<void>) => Promise<void>;
  close: () => Promise<void>;
};

// Seuls les noms de tables et de colonnes, fixés dans rows.ts, composent ces textes
const SQL = SPECS.map((t) => {
  const cols = ['user_id', ...allCols(t)], key = ['user_id', ...t.key];
  const update = t.cols.length ? `DO UPDATE SET ${t.cols.map((c) => `${c} = excluded.${c}`).join(', ')}` : 'DO NOTHING';
  return {
    t,
    select: `SELECT ${allCols(t).join(', ') || 'user_id'} FROM ${t.table} WHERE user_id = ?`,
    put: `INSERT INTO ${t.table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')}) ON CONFLICT (${key.join(', ')}) ${update}`,
    del: `DELETE FROM ${t.table} WHERE ${key.map((c) => `${c} = ?`).join(' AND ')}`,
  };
});

export async function migrate(db: Sql) {
  const v = Number((await db.all('PRAGMA user_version', []))[0]?.user_version ?? 0);
  if (v > MIGRATIONS.length) throw new Error('Cette base vient d’une version plus récente de FitTrack');
  for (let i = v; i < MIGRATIONS.length; i++) {
    // Un PRAGMA n'accepte pas de paramètre : le numéro est un entier du code
    await db.tx(async () => { await db.exec(MIGRATIONS[i]); await db.exec(`PRAGMA user_version = ${i + 1}`); });
  }
}

/**
 * Accès aux données par compte. Les appels ne doivent pas se chevaucher :
 * createSaver (src/lib/persist.ts) les fait passer un par un.
 */
export function createRepo(connect: () => Promise<Sql>, legacy: Storage): Backend {
  let db: Sql | null = null;
  /** Dernier contenu réellement enregistré : on n'écrit que la différence avec lui */
  let saved: { id: string; state: State; rows: Rows } | null = null;
  const base = () => { if (!db) throw new Error('La base n’est pas ouverte'); return db; };
  const now = () => new Date().toISOString();

  const read = async (id: string): Promise<Rows> => {
    const rows: Rows = {};
    for (const q of SQL) rows[q.t.table] = await base().all(q.select, [id]);
    return rows;
  };
  const load = async (id: string) => { const rows = await read(id), state = toState(rows); saved = { id, state, rows }; return state; };

  /** À appeler dans une transaction. Rend le nouveau contenu des tables. */
  const write = async (id: string, s: State, from: { state: State | null; rows: Rows }): Promise<Rows> => {
    const todo = SQL.filter((q) => !from.state || q.t.deps.some((k) => from.state![k] !== s[k])).map((q) => ({ q, d: diff(q.t, from.rows[q.t.table] ?? [], rowsOf(q.t, s)) }));
    for (const { q, d } of [...todo].reverse()) for (const r of d.del) await base().run(q.del, [id, ...q.t.key.map((k) => r[k])]);
    for (const { q, d } of todo) for (const r of d.put) await base().run(q.put, [id, ...allCols(q.t).map((c) => r[c])]);
    return { ...from.rows, ...Object.fromEntries(todo.map(({ q, d }) => [q.t.table, d.rows])) };
  };

  const hasUser = async (id: string) => (await base().all('SELECT id FROM users WHERE id = ?', [id])).length > 0;
  const status = async (id: string) => (await base().all('SELECT status FROM migrations_log WHERE user_id = ?', [id]))[0]?.status ?? null;
  const addUser = (id: string, email: string | null) => base().run('INSERT INTO users (id, email, created_at) VALUES (?, ?, ?)', [id, email, now()]);

  /** Copie une ancienne sauvegarde, la relit et la compare. Au moindre écart, rien n'est gardé dans la base. */
  const copy = async (id: string, text: string) => {
    try {
      const old = revive(text);
      // Personnes et challenges sont un catalogue de l'application : on garde les choix de l'utilisateur
      const s: State = {
        ...old,
        people: PEOPLE.map((x) => ({ ...x, state: old.people.find((y) => y.id === x.id)?.state ?? x.state })),
        challenges: CHALLENGES.map((x) => { const y = old.challenges.find((z) => z.id === x.id); return y ? { ...x, value: y.value, joined: y.joined } : x; }),
      };
      await base().tx(async () => {
        await addUser(id, null);
        await write(id, s, { state: null, rows: {} });
        if (fingerprint(toState(await read(id))) !== fingerprint(s)) throw new Error('Les données relues sont différentes');
        await base().run("INSERT INTO migrations_log (user_id, status, at) VALUES (?, 'copied', ?)", [id, now()]);
      });
    } catch (e) { throw new CopyError(e); }
  };

  return {
    async prepare() {
      if (!db) {
        const c = await connect();
        try {
          await c.exec('PRAGMA journal_mode = WAL');
          await c.exec('PRAGMA foreign_keys = ON');
          await migrate(c);
        } catch (e) { await c.close().catch(() => undefined); throw e; }
        db = c;
      }
      // Un échec ici ne bloque que le compte concerné : open() recommence la copie et affiche l'erreur
      const keys = await legacy.getAllKeys().catch(() => [] as string[]);
      for (const id of keys.filter((k) => k.startsWith(PREFIX)).map((k) => k.slice(PREFIX.length))) {
        try {
          const st = await status(id);
          if (st === 'deleted') await legacy.removeItem(stateKey(id));
          else if (!st && !(await hasUser(id))) { const text = await legacy.getItem(stateKey(id)); if (text) await copy(id, text); }
        } catch (e) { console.warn('Ancienne sauvegarde non copiée', e); }
      }
    },
    async open({ id, email, name }) {
      const st = await status(id);
      if (st === 'deleted') return null;
      if (!(await hasUser(id))) {
        if (st) throw new Error('Compte introuvable dans la base');
        const text = await legacy.getItem(stateKey(id)).catch((e) => { throw new CopyError(e); });
        if (text !== null) await copy(id, text);
        else {
          const s = initial(name);
          await base().tx(async () => { await addUser(id, email); await write(id, s, { state: null, rows: {} }); });
        }
      }
      await base().run('UPDATE users SET email = ? WHERE id = ? AND email IS NOT ?', [email, id, email]);
      return load(id);
    },
    async save(id, s) {
      if (saved?.id !== id) await load(id);
      const from = saved!;
      let rows = from.rows;
      await base().tx(async () => { rows = await write(id, s, from); });
      saved = { id, state: s, rows };
    },
    async remove(id) {
      await base().tx(async () => {
        await base().run('DELETE FROM users WHERE id = ?', [id]);
        await base().run("INSERT INTO migrations_log (user_id, status, at) VALUES (?, 'deleted', ?) ON CONFLICT (user_id) DO UPDATE SET status = excluded.status, at = excluded.at", [id, now()]);
      });
      if (saved?.id === id) saved = null;
      await legacy.removeItem(stateKey(id));
    },
    emailTaken: async (email) => (await base().all('SELECT id FROM users WHERE email = ?', [email])).length > 0,
  };
}
