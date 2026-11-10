/**
 * Temporary media handling until Phase 4 storage.
 * - Images  → IndexedDB, referenced as "idb:<key>" (survive refresh)
 * - Video/audio → session blob: URLs (expire on refresh)
 * - Anything else → a normal URL, kept as-is
 */
const DB = "birthday-media";
const STORE = "files";
const IDB_PREFIX = "idb:";

const liveBlobs = new Set<string>();
const resolved = new Map<string, string>();

function openDb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise((res, rej) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}

export const isIdb = (src: string) => src.startsWith(IDB_PREFIX);
export const isBlob = (src: string) => src.startsWith("blob:");
export const isTemporary = (src: string) => isIdb(src) || isBlob(src);
/** A blob: URL from an earlier page load can no longer be played. */
export const isExpired = (src: string) => isBlob(src) && !liveBlobs.has(src);

export type UploadKind = "image" | "video" | "audio";

export async function storeUpload(file: File): Promise<{ src: string; kind: UploadKind }> {
  const kind: UploadKind = file.type.startsWith("video") ? "video" : file.type.startsWith("audio") ? "audio" : "image";
  if (kind === "image") {
    const key = `img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    await tx("readwrite", (s) => s.put(file, key));
    const src = IDB_PREFIX + key;
    resolved.set(src, URL.createObjectURL(file));
    return { src, kind };
  }
  const url = URL.createObjectURL(file);
  liveBlobs.add(url);
  return { src: url, kind };
}

/** Turn stored tokens into playable URLs. Expired blobs resolve to "". */
export async function resolveAll(srcs: string[]): Promise<Map<string, string>> {
  for (const src of srcs) {
    if (!isIdb(src) || resolved.has(src)) continue;
    try {
      const blob = await tx<Blob | undefined>("readonly", (s) => s.get(src.slice(IDB_PREFIX.length)));
      resolved.set(src, blob ? URL.createObjectURL(blob) : "");
    } catch {
      resolved.set(src, "");
    }
  }
  return new Map(resolved);
}

export function resolveSrc(src: string, map: Map<string, string>): string {
  if (isIdb(src)) return map.get(src) ?? "";
  if (isExpired(src)) return "";
  return src;
}

/** Delete IndexedDB files no longer referenced anywhere in the content. */
export async function garbageCollect(referenced: string[]) {
  try {
    const keep = new Set(referenced.filter(isIdb).map((s) => s.slice(IDB_PREFIX.length)));
    const keys = await tx<IDBValidKey[]>("readonly", (s) => s.getAllKeys());
    for (const k of keys) {
      if (keep.has(String(k))) continue;
      await tx("readwrite", (s) => s.delete(k));
      const token = IDB_PREFIX + String(k);
      const url = resolved.get(token);
      if (url) URL.revokeObjectURL(url);
      resolved.delete(token);
    }
  } catch {
    /* IndexedDB unavailable — nothing to clean */
  }
}
