import { Firestore, getFirestore, initializeFirestore, persistentLocalCache } from 'firebase/firestore';

import { firebaseApp } from './firebaseApp';

function createFirestoreInstance(): Firestore {
  try {
    return initializeFirestore(firebaseApp, {
      localCache: persistentLocalCache(),
    });
  } catch {
    return getFirestore(firebaseApp);
  }
}

export const db = createFirestoreInstance();
