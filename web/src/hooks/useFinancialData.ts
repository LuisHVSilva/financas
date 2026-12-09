import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import type { Unsubscribe } from 'firebase/firestore';
import { RecordCatalog } from '../../../shared/finance';
import type { FinancialData, Indicator } from '../../../shared/types';
import { FirebaseService } from '../services/firebaseService';
import { RecordRepository } from '../repositories/recordRepository';
import { IndicatorRepository } from '../repositories/indicatorRepository';
import { IndicatorService } from '../services/indicatorService';
import { FormatService } from '../services/formatService';

interface FinancialState {
    user: User | null;
    ready: boolean;
    data: FinancialData;
    cdi: Indicator;
    error: string;
    setError: (value: string) => void;
    refresh: () => Promise<void>;
}

const repository: RecordRepository = new RecordRepository();
const indicators: IndicatorService = new IndicatorService(new IndicatorRepository());
const emptyIndicator: Indicator = { value: null, date: null, source: '' };

export function useFinancialData(): FinancialState {
    const [user, setUser] = useState<User | null>(null);
    const [ready, setReady] = useState<boolean>(!FirebaseService.auth);
    const [data, setData] = useState<FinancialData>(RecordCatalog.empty());
    const [cdi, setCdi] = useState<Indicator>(emptyIndicator);
    const [error, setError] = useState<string>('');

    const refresh = useCallback(async (): Promise<void> => {
        const current: User | null | undefined = FirebaseService.auth?.currentUser;
        if (!current) {
            return;
        }
        try {
            const result: Indicator = await indicators.getCdi();
            if (FirebaseService.auth?.currentUser === current) {
                setCdi(previous => result.value === null && previous.value !== null
                    ? { ...previous, source: 'BCB SGS 4389 — último valor consultado' }
                    : result);
            }
        }
        catch (failure: unknown) {
            if (FirebaseService.auth?.currentUser === current) {
                setError(FormatService.error(failure));
            }
        }
    }, []);

    useEffect((): (() => void) | undefined => {
        const auth: typeof FirebaseService.auth = FirebaseService.auth;
        if (!auth) {
            return undefined;
        }
        let unsubscribe: Unsubscribe | undefined;
        let timer: ReturnType<typeof setInterval> | undefined;
        let generation: number = 0;
        const authUnsubscribe: Unsubscribe = onAuthStateChanged(auth, (current: User | null): void => {
            generation += 1;
            const session: number = generation;
            unsubscribe?.();
            if (timer !== undefined) {
                clearInterval(timer);
            }
            setUser(null);
            setData(RecordCatalog.empty());
            setCdi(emptyIndicator);
            setReady(!current);
            if (!current) {
                return;
            }
            setError('');
            let initialized: boolean = false;
            unsubscribe = repository.subscribe((records: FinancialData): void => {
                if (session !== generation) {
                    return;
                }
                setData(records);
                setUser(current);
                setReady(true);
                if (!initialized) {
                    initialized = true;
                    void refresh();
                    timer = setInterval((): void => { void refresh(); }, 30 * 60 * 1000);
                }
            }, (failure: unknown): void => {
                if (session !== generation) {
                    return;
                }
                unsubscribe?.();
                if (timer !== undefined) {
                    clearInterval(timer);
                }
                setUser(null);
                setData(RecordCatalog.empty());
                setReady(true);
                setError(failure instanceof FirebaseError && failure.code === 'permission-denied'
                    ? 'Conta não autorizada ou ambiente ainda não configurado. Consulte o README.'
                    : FormatService.error(failure));
                void signOut(auth).catch((): void => {});
            });
        });
        return (): void => {
            generation += 1;
            unsubscribe?.();
            authUnsubscribe();
            if (timer !== undefined) {
                clearInterval(timer);
            }
        };
    }, [refresh]);

    return { user, ready, data, cdi, error, setError, refresh };
}
