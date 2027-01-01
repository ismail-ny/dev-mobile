import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { backend } from './db';
import { CopyError } from './db/types';
import { currentAccount, endSession, removeAccount, startSession, type Account } from './lib/auth';
import { today } from './lib/dates';
import { createSaver } from './lib/persist';
import { adapt, initial, update, type State } from './state';

export * from './state';

/** Le compte et ses données voyagent toujours ensemble : ils ne peuvent pas se mélanger */
type Box = { account: Account | null; s: State };
/** base : rien ne peut s'ouvrir · copie, compte : ce compte ne s'ouvre pas */
export type Problem = { kind: 'base' | 'copie' | 'compte'; retry: () => void; leave?: () => void };
type Ctx = {
  s: State; account: Account | null; ready: boolean;
  /** Empêche d'ouvrir les données : l'application affiche l'erreur à la place des écrans */
  problem: Problem | null;
  /** La dernière écriture a échoué : les changements sont en mémoire et seront réessayés */
  unsaved: boolean;
  retrySave: () => void;
  set: (fn: (s: State) => Partial<State>) => void;
  /** Charge les données de ce compte, et seulement celles-là */
  open: (a: Account) => Promise<void>;
  /** Déconnexion : enregistre, puis vide la mémoire. Échoue si l'enregistrement échoue. */
  close: () => Promise<void>;
  /** Supprime le compte connecté et ses données */
  wipe: () => Promise<void>;
};
const StoreContext = createContext<Ctx | null>(null);
const EMPTY: Box = { account: null, s: initial() };

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [box, setBox] = useState<Box>(EMPTY);
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [unsaved, setUnsaved] = useState(false);
  const [day, setDay] = useState(today);
  /** Dernier état demandé, même si l'affichage n'a pas encore suivi */
  const now = useRef<Box>(EMPTY);

  const api = useMemo(() => {
    const saver = createSaver<State>(backend.save, { onError: (e) => { if (e) console.warn('Enregistrement impossible', e); setUnsaved(!!e); } });
    const put = (b: Box) => { now.current = b; setBox(b); };
    const keep = (b: Box) => { put(b); if (b.account) saver.schedule(b.account.id, b.s); };
    const out = () => put({ account: null, s: initial() });

    /** Ouvre un compte. S'il ne s'ouvre pas, l'erreur s'affiche : jamais de compte vide à la place. Rend false si le compte a été supprimé. */
    const enter = async (a: Account): Promise<boolean> => {
      let s: State | null;
      try { await saver.flush(); s = await saver.run(() => backend.open(a)); } catch (e) {
        console.warn('Ouverture du compte impossible', e);
        setProblem({
          kind: e instanceof CopyError ? 'copie' : 'compte',
          retry: () => again(() => enter(a)),
          leave: () => again(async () => { await endSession(); out(); }),
        });
        return true;
      }
      // Suppression interrompue : on la termine
      if (!s) { await removeAccount(a.email); await endSession(); return false; }
      await startSession(a);
      keep({ account: a, s: adapt(s, false) });
      return true;
    };
    /** Au démarrage : la base, les anciennes sauvegardes, puis le compte resté connecté */
    const start = async () => {
      await saver.run(backend.prepare);
      const a = await currentAccount();
      if (a) await enter(a);
    };
    const again = (job: () => Promise<unknown>) => {
      setReady(false);
      setProblem(null);
      job().catch((e) => { console.warn('Démarrage impossible', e); setProblem({ kind: 'base', retry: () => again(start) }); }).finally(() => setReady(true));
    };
    return {
      start: () => again(start),
      flush: () => { saver.flush().catch(() => undefined); },
      refresh: () => { const b = now.current; if (b.account) keep({ ...b, s: adapt(b.s, false) }); },
      set: (fn: (s: State) => Partial<State>) => {
        const b = now.current;
        if (!b.account) return;
        keep({ account: b.account, s: update(b.s, fn(b.s)) });
      },
      open: async (a: Account) => { if (!(await enter(a))) throw new Error('Ce compte a été supprimé'); },
      close: async () => {
        const { account, s } = now.current;
        if (account) { saver.schedule(account.id, s); await saver.flush(); }
        await endSession();
        out();
      },
      wipe: async () => {
        const { account } = now.current;
        if (!account) return;
        await saver.remove(account.id, () => backend.remove(account.id));
        await removeAccount(account.email);
        await endSession();
        out();
      },
    };
  }, []);

  useEffect(() => { api.start(); }, [api]);
  // Nouveau jour : l'écran suit la date du téléphone et la semaine se complète
  useEffect(() => {
    const check = () => setDay(today());
    const timer = setInterval(check, 30000);
    // En arrière-plan, le téléphone peut fermer l'application à tout moment : on enregistre tout de suite
    const sub = AppState.addEventListener('change', (x) => { if (x === 'active') check(); else api.flush(); });
    return () => { clearInterval(timer); sub.remove(); };
  }, [api]);
  useEffect(() => { api.refresh(); }, [api, day]);

  const value = useMemo<Ctx>(() => ({ s: box.s, account: box.account, ready, problem, unsaved, retrySave: api.flush, set: api.set, open: api.open, close: api.close, wipe: api.wipe }), [box, ready, problem, unsaved, api, day]); // eslint-disable-line react-hooks/exhaustive-deps
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
export function useStore() {
  const c = useContext(StoreContext);
  if (!c) throw new Error('StoreProvider manquant');
  return c;
}
