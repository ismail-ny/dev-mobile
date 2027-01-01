import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { backend } from '../db';

/**
 * Comptes locaux, en attendant l'API (POST /auth/register et /auth/login du cahier des charges).
 * Chaque compte a sa propre entrée dans le coffre du téléphone ; son nom vient de l'empreinte de l'e-mail.
 * Le mot de passe n'est jamais gardé en clair. En production, Argon2id ou bcrypt se fera côté serveur.
 */
export type Account = { id: string; email: string; name: string; salt: string; hash: string };
const SESSION = 'fittrack.session';

const vault = {
  get: (k: string) => (Platform.OS === 'web' ? AsyncStorage.getItem(k) : SecureStore.getItemAsync(k)),
  set: (k: string, v: string) => (Platform.OS === 'web' ? AsyncStorage.setItem(k, v) : SecureStore.setItemAsync(k, v)),
  del: (k: string) => (Platform.OS === 'web' ? AsyncStorage.removeItem(k) : SecureStore.deleteItemAsync(k)),
};
const sha = (t: string) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, t);
const digest = (salt: string, pw: string) => sha(`${salt}:${pw}`);
const norm = (e: string) => e.trim().toLowerCase();
const keyOf = async (email: string) => `fittrack.account.${await sha(norm(email))}`;
const read = async (key: string): Promise<Account | null> => { const v = await vault.get(key); return v ? (JSON.parse(v) as Account) : null; };

export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
export const validPassword = (p: string) => p.length >= 8 && /\d/.test(p);

/** Crée le compte, ou rend null si l'e-mail est déjà pris */
export async function register(name: string, email: string, password: string): Promise<Account | null> {
  const key = await keyOf(email);
  // Le coffre connaît tous les comptes, même ceux dont l'e-mail n'est pas encore dans la base
  if (await vault.get(key)) return null;
  if (await backend.emailTaken(norm(email))) return null;
  const salt = Crypto.randomUUID();
  const a: Account = { id: Crypto.randomUUID(), email: norm(email), name: name.trim(), salt, hash: await digest(salt, password) };
  await vault.set(key, JSON.stringify(a));
  return a;
}
export async function login(email: string, password: string): Promise<Account | null> {
  const a = await read(await keyOf(email));
  return a && (await digest(a.salt, password)) === a.hash ? a : null;
}
export const removeAccount = async (email: string) => vault.del(await keyOf(email));

/** Compte resté connecté à la fermeture de l'application */
export const startSession = async (a: Account) => vault.set(SESSION, await keyOf(a.email));
export const endSession = () => vault.del(SESSION);
export async function currentAccount(): Promise<Account | null> {
  const key = await vault.get(SESSION);
  return key ? read(key) : null;
}
