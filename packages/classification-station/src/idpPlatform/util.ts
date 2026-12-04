/** Joins a base URL and a path with exactly one slash between them. */
export const joinUrl = (base: string, path: string): string =>
  `${base.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;

// Chunked because `String.fromCharCode` takes one argument per byte: spreading
// a whole PDF throws a RangeError.
const CHUNK_SIZE = 8192;

export const toBase64 = (data: ArrayBuffer): string => {
  const bytes = new Uint8Array(data);
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += CHUNK_SIZE) {
    binary += String.fromCharCode(
      ...bytes.subarray(offset, offset + CHUNK_SIZE),
    );
  }
  return btoa(binary);
};

export interface PendingWork<K, V> {
  get(key: K): Promise<V> | undefined;
  set(key: K, work: Promise<V>): unknown;
  delete(key: K): boolean;
}

/**
 * Hands a caller the work already under way for `key`, else starts it. The
 * entry is dropped once settled, so a later call starts afresh and a failure is
 * never reused.
 */
export function shareWhilePending<K, V>(
  pending: PendingWork<K, V>,
  key: K,
  start: () => Promise<V>,
): Promise<V> {
  const inFlight = pending.get(key);
  if (inFlight) return inFlight;

  const work = start();
  pending.set(key, work);
  const settle = () => {
    if (pending.get(key) === work) pending.delete(key);
  };
  work.then(settle, settle);
  return work;
}

/** The entry `byKey` keeps for `key`, created on first use. */
export function ofKey<K extends object, M>(
  byKey: WeakMap<K, M>,
  key: K,
  create: () => M,
): M {
  let entry = byKey.get(key);
  if (entry === undefined) {
    entry = create();
    byKey.set(key, entry);
  }
  return entry;
}
