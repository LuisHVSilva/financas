import type { Occurrence, Transaction } from '../types.js';
import { CivilCalendar } from './civilCalendar.js';

export type InstallmentFilter = 'all' | 'installments' | 'single';

export function matchesCategory(item: { categoryId?: string }, category: string): boolean {
    return !category || (item.categoryId || 'uncategorized') === category;
}

export function matchesInstallments(item: { parts: number }, filter: InstallmentFilter): boolean {
    return filter === 'all' || (item.parts > 1) === (filter === 'installments');
}

export function expenseTotal(rows: Occurrence[]): number {
    return rows.reduce((total, item) => total + item.amount, 0);
}

export function spendingComparison(current: Occurrence[], previous: Occurrence[], period: string, today: string) {
    const previousMonth = CivilCalendar.addMonth(period, -1);
    const day = Number(today.slice(8));
    const partial = CivilCalendar.month(today) === period;
    const through = partial ? today : CivilCalendar.dayIn(period, 31);
    const previousThrough = CivilCalendar.dayIn(previousMonth, partial ? day : 31);
    return {
        through,
        previousThrough,
        current: current.filter(item => item.date <= through),
        previous: previous.filter(item => item.date <= previousThrough)
    };
}

export function spendingGroups(current: Occurrence[], previous: Occurrence[], key: (item: Occurrence) => string) {
    const groups = new Map<string, { current: number; previous: number }>();
    for (const [period, rows] of [['current', current], ['previous', previous]] as const) {
        for (const item of rows) {
            const id = key(item);
            const group = groups.get(id) ?? { current: 0, previous: 0 };
            group[period] += item.amount;
            groups.set(id, group);
        }
    }
    return [...groups].map(([id, values]) => ({ id, ...values, difference: values.current - values.previous }))
        .sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference));
}

export function expenseSettlement(rows: Occurrence[], transactions: Transaction[]) {
    const invoiceTotals = new Map<string, number>();
    const paidTotals = new Map<string, number>();
    const invoiceKey = (cardId: string, month: string) => `${cardId}:${month}`;
    for (const item of rows) {
        if (item.kind === 'expense' && item.method === 'credit' && item.cardId) {
            const key = invoiceKey(item.cardId, CivilCalendar.month(item.date));
            invoiceTotals.set(key, (invoiceTotals.get(key) ?? 0) + item.amount);
        }
    }
    for (const item of transactions) {
        if (item.kind === 'invoicePayment' && item.status === 'paid' && item.invoiceMonth && item.cardId) {
            const key = invoiceKey(item.cardId, item.invoiceMonth);
            paidTotals.set(key, (paidTotals.get(key) ?? 0) + item.amount);
        }
    }
    return (item: Occurrence): boolean => {
        if (item.method !== 'credit' || !item.cardId) {return item.status === 'paid';}
        const key = invoiceKey(item.cardId, CivilCalendar.month(item.date));
        const total = invoiceTotals.get(key);
        return total !== undefined && (paidTotals.get(key) ?? 0) >= total;
    };
}
