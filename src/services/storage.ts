import { AuthSession, DemoDataset } from '@/types';
import { createInitialDemoDataset, SEED_VERSION } from '@/data/seedData';

const DATASET_STORAGE_KEY = 'mitaoe_placement_portal_data_v2';
const SESSION_STORAGE_KEY = 'mitaoe_placement_portal_session_v2';

// Remove legacy keys that may have contained old v1 schema
const LEGACY_KEYS = [
  'mitaoe_placement_demo_dataset_v1',
  'mitaoe_placement_demo_session_v1',
];

let memoryDataset: DemoDataset | null = null;
let memorySession: AuthSession | null = null;

function hasLocalStorage(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

function purgeLegacyStorage(): void {
  if (!hasLocalStorage()) return;
  for (const key of LEGACY_KEYS) {
    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
  }
}

export function loadDataset(): DemoDataset {
  if (hasLocalStorage()) {
    purgeLegacyStorage();
    try {
      const raw = window.localStorage.getItem(DATASET_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DemoDataset;
        if (parsed && parsed.version === SEED_VERSION && Array.isArray(parsed.students)) {
          return parsed;
        }
      }
    } catch {
      // Fallback to fresh seed on corrupted JSON
    }
    const fresh = createInitialDemoDataset();
    saveDataset(fresh);
    return fresh;
  }

  if (!memoryDataset) {
    memoryDataset = createInitialDemoDataset();
  }
  return memoryDataset;
}

export function saveDataset(dataset: DemoDataset): void {
  // Defensive strip: ensure no password property ever persists into storage
  const sanitized: DemoDataset = {
    ...dataset,
    users: dataset.users.map((u) => {
      const clone = { ...u } as Record<string, unknown>;
      delete clone.password;
      return clone as unknown as DemoDataset['users'][number];
    }),
  };

  if (hasLocalStorage()) {
    window.localStorage.setItem(DATASET_STORAGE_KEY, JSON.stringify(sanitized));
  } else {
    memoryDataset = sanitized;
  }
}

export function resetDataset(): DemoDataset {
  const fresh = createInitialDemoDataset();
  saveDataset(fresh);
  return fresh;
}

export function loadSession(): AuthSession | null {
  if (hasLocalStorage()) {
    try {
      const raw =
        window.localStorage.getItem(SESSION_STORAGE_KEY) ||
        window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as AuthSession;
    } catch {
      return null;
    }
  }
  return memorySession;
}

export function saveSession(session: AuthSession | null): void {
  if (hasLocalStorage()) {
    if (!session) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      return;
    }
    const serialized = JSON.stringify(session);
    if (session.rememberMe) {
      window.localStorage.setItem(SESSION_STORAGE_KEY, serialized);
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, serialized);
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } else {
    memorySession = session;
  }
}

export function clearAllDemoStorage(): void {
  if (hasLocalStorage()) {
    purgeLegacyStorage();
    window.localStorage.removeItem(DATASET_STORAGE_KEY);
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
  }
  memoryDataset = null;
  memorySession = null;
}
