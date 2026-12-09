import type { Card, FinancialData, MonthlyTotal, Occurrence, OptimizeParams, OptimizeResult, PurchaseOption, Transaction } from '../types.js';
import { CivilCalendar } from './civilCalendar.js';
import { OccurrenceEngine } from './occurrenceEngine.js';
import { BudgetEngine } from './budgetEngine.js';

export class InstallmentOptimizer {
    public static optimize(data: FinancialData, parameters: OptimizeParams): OptimizeResult {
        const { amount, maxParts = 12, start = CivilCalendar.month(CivilCalendar.today()), cdi = 10, margin = 10, cardId, discount = 0, interest = 0, purchaseDate = CivilCalendar.dayIn(start, 1) }: OptimizeParams = parameters;
        const card: Card | undefined = data.cards.find((item: Card): boolean => item.id === cardId);
        const first: string = card ? CivilCalendar.invoiceMonth(purchaseDate, card) : start;
        const offset: number = (Number(first.slice(0, 4)) - Number(start.slice(0, 4))) * 12 + Number(first.slice(5)) - Number(start.slice(5));
        const horizon: number = Math.max(1, maxParts + Math.max(0, offset));
        const { totals } = BudgetEngine.overview(data, start, horizon, cdi, margin);
        const committed: number = card ? this.committedLimit(data, start, card.id) : 0;
        const options: PurchaseOption[] = [];

        for (let count: number = 1; count <= maxParts; count++) {
            const total: number = count === 1 ? Math.round(amount * (1 - discount / 100)) : Math.round(amount * (1 + interest / 100));
            const part: number = Math.ceil(total / count);
            const months: MonthlyTotal[] = totals.slice(Math.max(0, offset), Math.max(0, offset) + count);
            const minimum: number = Math.min(...months.map((item: MonthlyTotal): number => item.available - part));
            const ok: boolean = months.length === count && minimum >= 0 && (!card || total <= card.limit - committed);
            options.push({ n: count, total, part, minimum, ok });
        }
        const best: PurchaseOption | null = options.filter((option: PurchaseOption): boolean => option.ok).sort((left: PurchaseOption, right: PurchaseOption): number => left.total - right.total || left.n - right.n)[0] ?? null;
        return { options, best, first, committed };
    }

    private static committedLimit(data: FinancialData, start: string, cardId: string): number {
        return OccurrenceEngine.occurrences(data, start, 120).filter((item: Occurrence): boolean => {
            if (item.cardId !== cardId || item.kind !== 'expense' || item.recurring) {
                return false;
            }
            return !data.transactions.some((payment: Transaction): boolean => payment.kind === 'invoicePayment' && payment.status === 'paid' && payment.cardId === cardId && payment.invoiceMonth === CivilCalendar.month(item.date));
        }).reduce((sum: number, item: Occurrence): number => sum + item.amount, 0);
    }
}
