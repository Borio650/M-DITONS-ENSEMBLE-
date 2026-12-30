import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  type User,
  getAuth,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const CALENDAR_SCOPES = [
  'https://www.googleapis.com/auth/calendar.events',
] as const;

const app = initializeApp(firebaseConfig);
const databaseId =
  (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId ||
  'ai-studio-mditonsensemble-3bf9d7ac-8181-414b-8337-afba7e1e9912';

export const db = getFirestore(app, databaseId);
export const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of CALENDAR_SCOPES) {
  provider.addScope(scope);
}
// Request fresh consent when user wants Calendar permissions
provider.setCustomParameters({ prompt: 'select_account' });

// Access token cached strictly in memory (never localStorage or sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function initAuth(
  onUserChange: (user: User | null, accessToken: string | null) => void,
): () => void {
  // Complete Google sign-in after a mobile redirect and recover its Calendar token.
  void getRedirectResult(auth)
    .then((result) => {
      if (!result) return;
      const credential = GoogleAuthProvider.credentialFromResult(result);
      cachedAccessToken = credential?.accessToken ?? null;
      onUserChange(result.user, cachedAccessToken);
    })
    .catch((error) => {
      console.error('Google redirect sign-in failed:', error);
    });

  return onAuthStateChanged(auth, (user) => {
    if (!user) {
      cachedAccessToken = null;
      onUserChange(null, null);
      return;
    }
    if (!isSigningIn) {
      onUserChange(user, cachedAccessToken);
    }
  });
}

export async function googleSignIn(options?: {
  forceConsent?: boolean;
}): Promise<{ user: User; accessToken: string | null }> {
  try {
    isSigningIn = true;
    const authProvider = new GoogleAuthProvider();
    for (const scope of CALENDAR_SCOPES) {
      authProvider.addScope(scope);
    }
    authProvider.setCustomParameters({
      prompt: options?.forceConsent ? 'consent select_account' : 'select_account',
    });

    // Mobile browsers and embedded Android browsers often block Firebase popups.
    // Use a full-page redirect there; initAuth() completes the result on return.
    const isMobile = typeof navigator !== 'undefined'
      && /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);

    if (isMobile) {
      await signInWithRedirect(auth, authProvider);
      // The browser navigates away; this promise intentionally remains pending
      // until the redirect completes and the app reloads.
      return await new Promise<{ user: User; accessToken: string | null }>(() => {});
    }

    const result = await signInWithPopup(auth, authProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    cachedAccessToken = credential?.accessToken ?? null;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export function getAccessToken(): string | null {
  return cachedAccessToken;
}

export function clearAccessToken(): void {
  cachedAccessToken = null;
}

export async function logout(): Promise<void> {
  cachedAccessToken = null;
  await auth.signOut();
}
