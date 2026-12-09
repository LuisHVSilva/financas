import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

export class FirebaseService {
    public static readonly configured: boolean = Boolean(
        import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_AUTH_DOMAIN &&
        import.meta.env.VITE_FIREBASE_PROJECT_ID && import.meta.env.VITE_FIREBASE_APP_ID
    );
    private static readonly app: FirebaseApp | null = FirebaseService.configured ? initializeApp({
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
        appId: import.meta.env.VITE_FIREBASE_APP_ID
    }) : null;
    public static readonly auth: Auth | null = FirebaseService.app ? getAuth(FirebaseService.app) : null;
    public static readonly provider: GoogleAuthProvider = new GoogleAuthProvider();
    private static readonly firestore: Firestore | null = FirebaseService.app ? getFirestore(FirebaseService.app) : null;

    public static database(): Firestore {
        if (!this.firestore || !this.auth?.currentUser) {
            throw new Error('Faça login antes de acessar os dados.');
        }
        return this.firestore;
    }
}
