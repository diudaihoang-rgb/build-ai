import type { ResultBatch } from "./types";

// Minimal promise wrapper over IndexedDB for persisting generation history,
// mirroring the original project's browser-side history store.

const DB_NAME = "studio";
const STORE = "history";
const VERSION = 1;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx(db: IDBDatabase, mode: IDBTransactionMode): IDBObjectStore {
  return db.transaction(STORE, mode).objectStore(STORE);
}

export async function loadHistory(): Promise<ResultBatch[]> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const req = tx(db, "readonly").getAll();
      req.onsuccess = () => {
        const rows = (req.result as ResultBatch[]) ?? [];
        rows.sort((a, b) => b.createdAt - a.createdAt);
        resolve(rows);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveBatch(batch: ResultBatch): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const store = tx(db, "readwrite");
    store.put(batch);
    store.transaction.oncomplete = () => resolve();
    store.transaction.onerror = () => reject(store.transaction.error);
  });
}

export async function deleteBatch(id: number): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const store = tx(db, "readwrite");
    store.delete(id);
    store.transaction.oncomplete = () => resolve();
    store.transaction.onerror = () => reject(store.transaction.error);
  });
}

export async function clearHistory(): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const store = tx(db, "readwrite");
    store.clear();
    store.transaction.oncomplete = () => resolve();
    store.transaction.onerror = () => reject(store.transaction.error);
  });
}
