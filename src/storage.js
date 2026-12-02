const memoryStore = new Map();
const REMOVED = Symbol('removed');

function getBrowserStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Accessing window.localStorage can throw SecurityError in sandboxed iframes
  }
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

export function safeGetItem(key) {
  if (memoryStore.has(key)) {
    const cached = memoryStore.get(key);
    return cached === REMOVED ? null : cached;
  }
  const ls = getBrowserStorage();
  if (ls) {
    try {
      return ls.getItem(key);
    } catch {
      // Fall back to in-memory store
    }
  }
  return null;
}

export function safeSetItem(key, value) {
  const str = String(value);
  const ls = getBrowserStorage();
  if (ls) {
    try {
      ls.setItem(key, str);
      memoryStore.delete(key);
      return true;
    } catch {
      // Fall back to in-memory store on quota or sandbox errors
    }
  }
  memoryStore.set(key, str);
  return false;
}

export function safeRemoveItem(key) {
  const ls = getBrowserStorage();
  if (ls) {
    try {
      ls.removeItem(key);
      memoryStore.delete(key);
      return true;
    } catch {
      // Mark removed in memory so stale storage is hidden if removeItem throws
    }
  }
  memoryStore.set(key, REMOVED);
  return false;
}

export function clearMemoryStorageFallback() {
  memoryStore.clear();
}
