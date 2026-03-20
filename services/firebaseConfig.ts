import { initializeApp } from 'firebase/app';
import { initializeAuth, getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const missingFirebaseVars = Object.entries(firebaseConfig)
    .filter(([, value]) => !value)
    .map(([key]) => key);

export const isFirebaseConfigured = missingFirebaseVars.length === 0;

let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
    const app = initializeApp(firebaseConfig);
    try {
        auth = initializeAuth(app);
    } catch {
        auth = getAuth(app);
    }
    db = getFirestore(app);
} else {
    console.warn('[DEV] Firebase not configured — running in mock auth mode.');
}

export { auth, db };
