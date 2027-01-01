import { initial, type State } from '../state';

/** Ancienne sauvegarde : tout l'état en JSON, une clé AsyncStorage par compte. Toujours utilisée sur le web. */
export type Storage = { getItem: (k: string) => Promise<string | null>; setItem: (k: string, v: string) => Promise<void>; removeItem: (k: string) => Promise<void>; getAllKeys: () => Promise<readonly string[]> };
export const PREFIX = 'fittrack.state.v2.';
export const stateKey = (id: string) => `${PREFIX}${id}`;

/** Complète une ancienne sauvegarde avec les champs ajoutés depuis */
export function revive(text: string, name = ''): State {
  const old = JSON.parse(text) as Partial<State> | null;
  if (!old || typeof old !== 'object' || Array.isArray(old)) throw new Error('Ancienne sauvegarde illisible');
  const base = initial(name);
  return { ...base, ...old, user: { ...base.user, ...old.user }, settings: { ...base.settings, ...old.settings, notif: { ...base.settings.notif, ...old.settings?.notif } } };
}
