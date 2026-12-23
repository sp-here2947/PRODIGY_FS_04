import { buildSeedDemoState, DEMO_STATE_VERSION, type DemoState } from './demoData';

const DB_NAME = 'petalie-demo';
const STORE_NAME = 'room';
const STATE_KEY = 'demo-state';

let dbPromise: Promise<IDBDatabase | null> | null = null;
let memoryState: DemoState | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

async function idbRead(): Promise<DemoState | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(STATE_KEY);
      req.onsuccess = () => resolve((req.result as DemoState | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbWrite(state: DemoState): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(state, STATE_KEY);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
      tx.onabort = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

function readLocalFallback(): DemoState | null {
  try {
    const raw = localStorage.getItem('petalie.demo.state');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoState;
    return parsed?.version === DEMO_STATE_VERSION ? parsed : null;
  } catch {
    return null;
  }
}

function writeLocalFallback(state: DemoState) {
  try {
    localStorage.setItem('petalie.demo.state', JSON.stringify(state));
  } catch {
    // The in-memory state and IndexedDB copy keep the demo usable even when this fails.
  }
}

function isValidState(value: DemoState | null): value is DemoState {
  return Boolean(
    value &&
      value.version === DEMO_STATE_VERSION &&
      Array.isArray(value.profiles) &&
      Array.isArray(value.conversations) &&
      Array.isArray(value.messages),
  );
}

export async function loadDemoState(): Promise<DemoState> {
  if (memoryState) return memoryState;
  const stored = await idbRead();
  if (isValidState(stored)) {
    memoryState = stored;
    return stored;
  }
  const local = readLocalFallback();
  if (isValidState(local)) {
    memoryState = local;
    return local;
  }
  const seeded = buildSeedDemoState();
  memoryState = seeded;
  await saveDemoState(seeded);
  return seeded;
}

export async function saveDemoState(state: DemoState): Promise<void> {
  memoryState = state;
  const written = await idbWrite(state);
  if (!written) writeLocalFallback(state);
}

export function cloneDemoState(state: DemoState): DemoState {
  if (typeof structuredClone === 'function') return structuredClone(state);
  return JSON.parse(JSON.stringify(state)) as DemoState;
}

/** Reset the demo room to its original, freshly-timestamped sample data. */
export async function resetDemoState(): Promise<DemoState> {
  const seeded = buildSeedDemoState();
  await saveDemoState(seeded);
  return seeded;
}
