import AsyncStorage from '@react-native-async-storage/async-storage';
import { initial } from '../state';
import { revive, stateKey } from './legacy';
import type { Backend } from './types';

/** Web : une clé AsyncStorage par compte, comme avant */
export const backend: Backend = {
  prepare: async () => undefined,
  open: async ({ id, name }) => { const v = await AsyncStorage.getItem(stateKey(id)); return v ? revive(v, name) : initial(name); },
  save: (id, s) => AsyncStorage.setItem(stateKey(id), JSON.stringify(s)),
  remove: (id) => AsyncStorage.removeItem(stateKey(id)),
  emailTaken: async () => false,
};
