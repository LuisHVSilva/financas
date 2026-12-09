export { CivilCalendar } from './engines/civilCalendar.js';
export { OccurrenceEngine } from './engines/occurrenceEngine.js';
export { InvestmentEngine } from './engines/investmentEngine.js';
export { BudgetEngine } from './engines/budgetEngine.js';
export { InstallmentOptimizer } from './engines/installmentOptimizer.js';
import type { FinancialData, RecordKind } from './types.js';
export class RecordCatalog {
    public static readonly kinds: RecordKind[] = ['accounts', 'cards', 'categories', 'transactions', 'recurrences', 'budgets', 'investments', 'goals'];
    public static isRecordKind(value: string): value is RecordKind {
        return this.kinds.some((kind: RecordKind): boolean => kind === value);
    }
    public static empty(): FinancialData {
        return {
            accounts: [], cards: [], categories: [], transactions: [], recurrences: [], budgets: [], investments: [], goals: []
        };
    }
}
