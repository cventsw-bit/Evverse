import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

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
  path: string | null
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
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export const BLUEPRINT_LIMITS = {
  idMax: 128,
  idPattern: /^[a-zA-Z0-9_\-]+$/,
  evverseIdPattern: /^EV-[A-Z0-9]{5}$/,
  inviteCodePattern: /^PH-[A-Z0-9]{4,10}$/,
  userNameMax: 80,
  userBioMax: 200,
  userLocationMax: 100,
  avatarMax: 1000,
  emailMax: 160,
  eventTitleMax: 120,
  eventDescMax: 1000,
  eventImageMax: 150000,
  commentTextMax: 500,
  captionMax: 240,
  reasonMax: 500,
  messageMax: 1000,
  boundedIdListMax: 50,
  tagListMax: 10,
  maxVideoSec: 45,
};

export function sanitizeStr(val: string | undefined | null, maxLen: number, fallback = ''): string {
  const s = (val ?? fallback).trim();
  return s.length > maxLen ? s.slice(0, maxLen) : s;
}

export function sanitizeDocId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, BLUEPRINT_LIMITS.idMax);
  return cleaned || `id-${Date.now()}`;
}

export async function compressDataUrlForFirestore(
  dataUrl: string,
  maxChars = 120000
): Promise<string> {
  if (!dataUrl.startsWith('data:image/') || dataUrl.length <= maxChars) {
    return dataUrl.slice(0, BLUEPRINT_LIMITS.eventImageMax);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 720;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve('/src/assets/images/event_paint_powder_1796305894405.jpg');
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      let compressed = canvas.toDataURL('image/jpeg', 0.72);
      if (compressed.length > maxChars) {
        compressed = canvas.toDataURL('image/jpeg', 0.5);
      }
      resolve(
        compressed.length <= BLUEPRINT_LIMITS.eventImageMax
          ? compressed
          : '/src/assets/images/event_paint_powder_1796305894405.jpg'
      );
    };
    img.onerror = () => {
      resolve('/src/assets/images/event_paint_powder_1796305894405.jpg');
    };
    img.src = dataUrl;
  });
}
