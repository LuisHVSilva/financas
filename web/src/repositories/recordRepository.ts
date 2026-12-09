import { collection, doc, getDocsFromServer, onSnapshot, orderBy, query, runTransaction, serverTimestamp, type CollectionReference, type DocumentReference, type DocumentData, type QuerySnapshot, type Transaction, type DocumentSnapshot, type Unsubscribe } from 'firebase/firestore';
import { RecordCatalog } from '../../../shared/finance';
import type { FinancialData, FinancialRecord, RecordKind } from '../../../shared/types';
import { FirebaseService } from '../services/firebaseService';
import { schemas } from '../validators/recordSchemas';
import type { RecordValues } from '../validators/referenceValidator';
import type { RecordMutation, RecordMutationRepository } from './recordMutation';

export class RecordRepository implements RecordMutationRepository {
    private records(): CollectionReference<DocumentData> {
        return collection(FirebaseService.database(), 'households', 'shared', 'records');
    }

    private household(): DocumentReference<DocumentData> {
        return doc(FirebaseService.database(), 'households', 'shared');
    }

    private decode(snapshot: QuerySnapshot<DocumentData>): FinancialData {
        const data: FinancialData = RecordCatalog.empty();
        for (const item of snapshot.docs) {
            const raw: DocumentData = item.data();
            if (typeof raw.kind !== 'string' || !RecordCatalog.isRecordKind(raw.kind) || !Number.isSafeInteger(raw.revision) || raw.revision < 1) {
                throw new Error('Registro inválido no Firestore: ' + item.id);
            }
            const kind: RecordKind = raw.kind;
            const values: RecordValues = schemas[kind].parse(raw.data);
            const record: FinancialRecord = { ...values, id: item.id, revision: raw.revision } as FinancialRecord;
            const records: FinancialRecord[] = data[kind];
            records.push(record);
        }
        return data;
    }

    public async load(): Promise<FinancialData> {
        return this.decode(await getDocsFromServer(query(this.records(), orderBy('updatedAt', 'desc'))));
    }

    public subscribe(next: (data: FinancialData) => void, failure: (error: unknown) => void): Unsubscribe {
        return onSnapshot(query(this.records(), orderBy('updatedAt', 'desc')), { includeMetadataChanges: true }, (snapshot: QuerySnapshot<DocumentData>): void => {
            if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) {
                return;
            }
            try {
                next(this.decode(snapshot));
            }
            catch (error: unknown) {
                failure(error);
            }
        }, failure);
    }

    public async mutate(operation: (data: FinancialData) => RecordMutation): Promise<string> {
        const household: DocumentReference<DocumentData> = this.household();
        const records: CollectionReference<DocumentData> = this.records();
        return runTransaction(FirebaseService.database(), async (transaction: Transaction): Promise<string> => {
            // A revisão comum serializa as mutações, inclusive as que verificam referências cruzadas.
            const control: DocumentSnapshot<DocumentData> = await transaction.get(household);
            const version: unknown = control.data()?.revision;
            if (typeof version !== 'number' || !Number.isSafeInteger(version) || version < 0) {
                throw new Error('Ambiente financeiro não configurado. Consulte o README.');
            }
            const data: FinancialData = this.decode(await getDocsFromServer(records));
            const mutation: RecordMutation = operation(data);
            const target: DocumentReference<DocumentData> = doc(records, mutation.id);
            if (mutation.values === null) {
                transaction.delete(target);
            }
            else {
                transaction.set(target, { kind: mutation.kind, revision: mutation.revision, data: mutation.values, updatedAt: serverTimestamp() });
            }
            transaction.update(household, { revision: version + 1 });
            return mutation.id;
        });
    }
}
