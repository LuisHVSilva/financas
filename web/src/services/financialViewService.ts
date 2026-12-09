import type { Account, Card, FinancialData, Occurrence, RecordKind, Transaction } from '../../../shared/types';
import { CivilCalendar } from '../../../shared/finance';
import { cardLabel } from './cardLabel';
export class FinancialViewService {
    public constructor(private readonly data: FinancialData, private readonly expenses: Occurrence[], private readonly period: string) {
    }
    public name(kind: RecordKind, id?: string): string {
        if (kind === 'cards') {
            const card = this.data.cards.find(item => item.id === id);
            return card ? cardLabel(card) : '—';
        }
        return this.data[kind].find((record): boolean => record.id === id)?.name ?? '—';
    }
    public balance(account: Account): number {
        return account.balance + this.data.transactions.filter((item: Transaction): boolean => item.status === 'paid' && item.method !== 'credit').reduce((sum: number, item: Transaction): number => sum + (item.accountId === account.id ? (item.kind === 'income' ? item.amount : -item.amount) : 0) + (item.kind === 'transfer' && item.toAccountId === account.id ? item.amount : 0), 0);
    }
    public categorySpend(id: string): number {
        return this.expenses.filter((item: Occurrence): boolean => item.categoryId === id).reduce((sum: number, item: Occurrence): number => sum + item.amount, 0);
    }
    public cardTotal(card: Card): number {
        return this.expenses.filter((item: Occurrence): boolean => item.cardId === card.id && item.method === 'credit').reduce((sum: number, item: Occurrence): number => sum + item.amount, 0);
    }
    public cardPaid(card: Card): number {
        return this.data.transactions.filter((item: Transaction): boolean => item.kind === 'invoicePayment' && item.cardId === card.id && item.invoiceMonth === this.period && item.status === 'paid').reduce((sum: number, item: Transaction): number => sum + item.amount, 0);
    }
    public exportData(): void {
        const link: HTMLAnchorElement = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([JSON.stringify(this.data, null, 2)], { type: 'application/json' }));
        link.download = 'saldo-' + CivilCalendar.today() + '.json';
        link.click();
        URL.revokeObjectURL(link.href);
    }
}
