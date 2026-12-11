import type { ReactElement, ReactNode } from 'react';
import type { User } from 'firebase/auth';
import type { Account, Card, FinancialData, FinancialRecord, Indicator, MonthlyTotal, Occurrence, OptimizeResult, Overview, RecordKind, Transaction } from '../../../shared/types';
import type { FormValues } from '../config/formConfig';
export interface SimulationInput {
    amount: number;
    maxParts: number;
    discount: number;
    interest: number;
    cardId: string;
    purchaseDate: string;
}
export interface PageContext {
    data: FinancialData;
    cdi: Indicator;
    manual: string;
    setManual: (value: string) => void;
    margin: number;
    setMargin: (value: number) => void;
    theme: string;
    setTheme: (value: string) => void;
    user: User;
    period: string;
    setPeriod: (value: string) => void;
    model: Overview;
    cur: MonthlyTotal;
    items: Occurrence[];
    expenses: Occurrence[];
    get: (kind: RecordKind, id?: string) => string;
    edit: (kind: RecordKind, record?: FormValues | FinancialRecord) => void;
    action: (kind: RecordKind, record: FinancialRecord) => ReactElement;
    add: (kind: RecordKind) => ReactElement;
    balance: (account: Account) => number;
    categorySpend: (id: string) => number;
    cardTotal: (card: Card) => number;
    cardPaid: (card: Card) => number;
    metric: (label: string, value: ReactNode, detail?: string) => ReactElement;
    rowTable: (rows: Transaction[], includeActions?: boolean) => ReactElement;
    exportData: () => void;
    sim: SimulationInput;
    setSimulation: (value: SimulationInput) => void;
    result: OptimizeResult | null;
    setResult: (value: OptimizeResult | null) => void;
    loading: boolean;
    setLoading: (value: boolean) => void;
    setError: (value: string) => void;
    rate: number;
}
