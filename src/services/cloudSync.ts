import { doc, getDoc, setDoc } from 'firebase/firestore';

import { db } from '../firebaseFirestore';

type SyncedEnvelope<T> = {
  data: T;
  updatedAt: number;
};

const pendingTimers = new Map<string, ReturnType<typeof setTimeout>>();

/**
 * Fetches a module's cloud snapshot once (no persistent listener) to minimize Firestore reads.
 * Returns null if offline, unauthenticated ('guest'), or document does not exist.
 */
export async function pullModuleFromCloud<T>(
  uid: string,
  moduleName: string,
): Promise<SyncedEnvelope<T> | null> {
  if (!uid || uid === 'guest') {
    return null;
  }

  try {
    const ref = doc(db, 'users', uid, 'modules', moduleName);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      return null;
    }
    const raw = snap.data() as Partial<SyncedEnvelope<T>>;
    if (raw && raw.data !== undefined && typeof raw.updatedAt === 'number') {
      return { data: raw.data, updatedAt: raw.updatedAt };
    }
    return null;
  } catch (error) {
    console.warn(`Firestore pull skipped for ${moduleName}:`, error);
    return null;
  }
}

/**
 * Debounced write to Firestore to prevent excessive writes during rapid user edits.
 */
export function scheduleModuleCloudSync<T>(
  uid: string,
  moduleName: string,
  data: T,
  updatedAt: number = Date.now(),
  debounceMs = 1500,
): void {
  if (!uid || uid === 'guest') {
    return;
  }

  const key = `${uid}:${moduleName}`;
  const existing = pendingTimers.get(key);
  if (existing) {
    clearTimeout(existing);
  }

  const timer = setTimeout(() => {
    pendingTimers.delete(key);
    const ref = doc(db, 'users', uid, 'modules', moduleName);
    setDoc(ref, { data, updatedAt }, { merge: true }).catch((error) => {
      console.warn(`Firestore sync failed for ${moduleName}:`, error);
    });
  }, debounceMs);

  pendingTimers.set(key, timer);
}
