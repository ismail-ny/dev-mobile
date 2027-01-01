/**
 * File d'écriture. Une seule opération à la fois, dans l'ordre. Chaque écriture porte l'identifiant du compte ET ses données :
 * une écriture en retard ne peut donc jamais finir dans le compte d'un autre.
 * Un changement ne quitte la mémoire qu'une fois enregistré : après un échec, il est réessayé.
 */
export type SaverOptions = { delay?: number; retry?: number[]; onError?: (e: unknown | null) => void };

export function createSaver<T>(write: (id: string, data: T) => Promise<void>, { delay = 250, retry = [2000, 5000, 15000, 30000], onError }: SaverOptions = {}) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let queue: Promise<unknown> = Promise.resolve();
  let fails = 0;
  const pending = new Map<string, T>();
  const gone = new Set<string>();

  /** Attend son tour, puis s'exécute seul */
  const run = <R>(job: () => Promise<R>): Promise<R> => { const r = queue.then(job); queue = r.catch(() => undefined); return r; };
  const plan = (ms: number) => { clearTimeout(timer); timer = setTimeout(() => { flush().catch(() => undefined); }, ms); };

  /** Écrit tout de suite ce qui attend, y compris ce qui arrive pendant l'écriture. Échoue si une écriture échoue. */
  const flush = (): Promise<void> => {
    clearTimeout(timer);
    return run(async () => {
      try {
        while (pending.size) {
          const [id, data] = pending.entries().next().value as [string, T];
          await write(id, data);
          if (pending.get(id) === data) pending.delete(id);
        }
      } catch (e) {
        plan(retry[Math.min(fails++, retry.length - 1)]);
        onError?.(e);
        throw e;
      }
      if (fails) { fails = 0; onError?.(null); }
    });
  };
  return {
    run,
    flush,
    schedule(id: string, data: T) {
      if (gone.has(id)) return;
      pending.set(id, data);
      // Après un échec, le prochain essai est déjà prévu
      if (!fails) plan(delay);
    },
    /** Efface un seul compte et bloque ses écritures en retard */
    async remove(id: string, erase: () => Promise<void>) {
      const kept = pending.get(id);
      gone.add(id);
      pending.delete(id);
      try { await run(erase); } catch (e) {
        gone.delete(id);
        if (kept !== undefined) { pending.set(id, kept); plan(delay); }
        throw e;
      }
      if (fails && !pending.size) { fails = 0; clearTimeout(timer); onError?.(null); }
    },
  };
}
