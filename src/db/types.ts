import type { Account } from '../lib/auth';
import type { State } from '../state';

/** Ce que l'application demande à la sauvegarde : SQLite sur Android et iPhone, AsyncStorage sur le web */
export type Backend = {
  /** Ouvre la base, la met à jour et copie les anciennes sauvegardes. Peut être relancé après un échec. */
  prepare: () => Promise<void>;
  /** Données de ce compte ; crée un compte neuf s'il n'en a jamais eu. null : compte supprimé, il reste à finir de l'effacer. */
  open: (a: Pick<Account, 'id' | 'email' | 'name'>) => Promise<State | null>;
  /** Tout est écrit, ou rien */
  save: (id: string, s: State) => Promise<void>;
  remove: (id: string) => Promise<void>;
  emailTaken: (email: string) => Promise<boolean>;
};
/** La copie de l'ancienne sauvegarde a échoué : le compte ne doit pas s'ouvrir */
export class CopyError extends Error {
  constructor(public reason: unknown) { super(`Copie impossible : ${reason instanceof Error ? reason.message : String(reason)}`); this.name = 'CopyError'; }
}
