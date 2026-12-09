import { doc, getDocFromCache, getDocFromServer, setDoc, type DocumentReference, type DocumentData, type DocumentSnapshot } from 'firebase/firestore';
import type { Indicator } from '../../../shared/types';
import { FirebaseService } from '../services/firebaseService';

export interface CachedIndicator {
    data: Indicator;
    updatedAt: number;
}

export class IndicatorRepository {
    private reference(): DocumentReference<DocumentData> {
        return doc(FirebaseService.database(), 'households', 'shared', 'indicators', 'cdi');
    }

    public async find(): Promise<CachedIndicator | undefined> {
        const reference = this.reference();
        const snapshot: DocumentSnapshot<DocumentData> = await getDocFromServer(reference).catch(() => getDocFromCache(reference));
        const value: DocumentData | undefined = snapshot.data();
        if (!value || typeof value.data?.value !== 'number' || typeof value.data?.date !== 'string' || typeof value.updatedAt !== 'number') {
            return undefined;
        }
        return { data: { value: value.data.value, date: value.data.date, source: 'BCB SGS 4389' }, updatedAt: value.updatedAt };
    }

    public async save(data: Indicator): Promise<void> {
        await setDoc(this.reference(), { data, updatedAt: Date.now() });
    }
}
