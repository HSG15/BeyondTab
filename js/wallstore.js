// Wallpapers (IndexedDB).

/* ---------------- wallpapers ---------------- */

const DB_NAME = 'bettertab';
const DB_VERSION = 1;
const STORE = 'wallpapers';

let dbPromise = null;
function db() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const d = req.result;
        if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

function tx(mode, fn) {
  return db().then((d) => new Promise((resolve, reject) => {
    const t = d.transaction(STORE, mode);
    const s = t.objectStore(STORE);
    const out = fn(s);
    t.oncomplete = () => resolve(out?.result ?? out);
    t.onerror = () => reject(t.error);
  }));
}

/** { id, name, createdAt, bg: Blob, fg: Blob|null, thumb: Blob, clockTop: number(vh) } */
export const putWallpaper = (w) => tx('readwrite', (s) => { s.put(w); return w; });
export const getWallpaper = (id) => tx('readonly', (s) => s.get(id));
export const deleteWallpaper = (id) => tx('readwrite', (s) => s.delete(id));
export const clearWallpapers = () => tx('readwrite', (s) => s.clear());
export async function listWallpapers() {
  const all = await tx('readonly', (s) => s.getAll());
  return (all || []).sort((a, b) => a.createdAt - b.createdAt);
}
