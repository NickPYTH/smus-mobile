import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { Tokens } from './types';

const CURRENT = 'smus.tokens';
const MEMBER = 'smus.member-tokens';

let current: Tokens | null = null;
let member: Tokens | null = null;

const parse = (raw: string | null): Tokens | null => {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Tokens;
    return value?.access && value?.refresh ? value : null;
  } catch {
    return null;
  }
};

const read = async (key: string) => {
  if (Platform.OS === 'web') return AsyncStorage.getItem(key);
  return SecureStore.getItemAsync(key);
};

const write = async (key: string, value: string) => {
  if (Platform.OS === 'web') await AsyncStorage.setItem(key, value);
  else await SecureStore.setItemAsync(key, value);
};

const remove = async (key: string) => {
  if (Platform.OS === 'web') await AsyncStorage.removeItem(key);
  else await SecureStore.deleteItemAsync(key);
};

export const tokenStorage = {
  get: () => current,
  getMember: () => member,
  hydrate: async () => {
    current = parse(await read(CURRENT));
    member = parse(await read(MEMBER));
  },
  set: async (tokens: Tokens) => {
    current = tokens;
    await write(CURRENT, JSON.stringify(tokens));
  },
  setMember: async (tokens: Tokens) => {
    member = tokens;
    await write(MEMBER, JSON.stringify(tokens));
  },
  clear: async () => {
    current = null;
    await remove(CURRENT);
  },
  clearMember: async () => {
    member = null;
    await remove(MEMBER);
  },
};
