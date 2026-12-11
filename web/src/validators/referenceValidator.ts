import { CivilCalendar, OccurrenceEngine, RecordCatalog } from '../../../shared/finance.js';
import type { FinancialData, RecordKind, Card } from '../../../shared/types.js';
export type RecordValues = Record<string, unknown>;
export class ReferenceValidator {
    private readonly fields: Record<string, RecordKind> = {
        accountId: 'accounts', toAccountId: 'accounts', cardId: 'cards', categoryId: 'categories', investmentId: 'investments', parent: 'categories', recurrenceId: 'recurrences'
    };
    public validate(kind: RecordKind, value: RecordValues, data: FinancialData, id: string): void {
        for (const [field, target] of Object.entries(this.fields)) {
            if (value[field] && !data[target].some((record): boolean => record.id === value[field])) {
                throw new Error(`Referência inválida: ${field}`);
            }
        }
        if ((kind === 'transactions' || kind === 'recurrences') && value.method === 'credit') {
            if (value.kind !== 'expense') {
                throw new Error('Crédito disponível apenas para despesas.');
            }
            if (!value.cardId) {
                throw new Error('Selecione o cartão.');
            }
        }
        if (kind === 'budgets' && value.categoryId === '' && data.budgets.some(budget => budget.id !== id && budget.categoryId === '')) {
            throw new Error('Já existe uma meta geral de crédito.');
        }
        if (kind === 'goals' && value.investmentId && data.goals.some((goal): boolean => goal.id !== id && goal.investmentId === value.investmentId)) {
            throw new Error('Investimento já vinculado a outra meta.');
        }
        if (kind === 'recurrences' && value.end && String(value.end) < String(value.start)) {
            throw new Error('Data final anterior à inicial.');
        }
        if (kind === 'categories' && value.parent === id) {
            throw new Error('Categoria não pode ser pai de si mesma.');
        }
        if (kind === 'transactions') {
            this.validateTransaction(value, data, id);
        }
    }
    private validateTransaction(value: RecordValues, data: FinancialData, id: string): void {
        if (value.method === 'credit' && value.kind !== 'expense') {
            throw new Error('Crédito disponível apenas para despesas.');
        }
        if (value.kind === 'transfer' && (!value.accountId || !value.toAccountId || value.accountId === value.toAccountId || value.method === 'credit')) {
            throw new Error('Informe duas contas diferentes.');
        }
        if (value.kind === 'contribution' && (!value.investmentId || !value.accountId || value.method === 'credit')) {
            throw new Error('Informe a conta e o investimento.');
        }
        if (value.kind === 'expense' && value.method === 'credit' && !value.firstMonth) {
            const card: Card | undefined = data.cards.find((item: Card): boolean => item.id === value.cardId);
            if (!card) {
                throw new Error('Cartão inválido.');
            }
            value.firstMonth = CivilCalendar.invoiceMonth(String(value.date), card);
        }
        if (value.kind === 'invoicePayment') {
            if (!value.invoiceMonth || !value.cardId || !value.accountId || value.method === 'credit') {
                throw new Error('Informe cartão, mês da fatura e conta de origem.');
            }
            const total: number = OccurrenceEngine.occurrences(data, String(value.invoiceMonth), 1).filter((item): boolean => item.kind === 'expense' && item.method === 'credit' && item.cardId === value.cardId).reduce((sum: number, item): number => sum + item.amount, 0);
            if (value.amount !== total || value.status !== 'paid') {
                throw new Error('Registre somente a liquidação integral da fatura, com valor igual ao total previsto.');
            }
            if (data.transactions.some((item): boolean => item.id !== id && item.kind === 'invoicePayment' && item.cardId === value.cardId && item.invoiceMonth === value.invoiceMonth)) {
                throw new Error('Já existe pagamento para esta fatura.');
            }
        }
        if (value.recurrenceId && data.transactions.some((item): boolean => item.id !== id && item.recurrenceId === value.recurrenceId && (item.occurrenceDate || item.date) === (value.occurrenceDate || value.date))) {
            throw new Error('Ocorrência já registrada.');
        }
    }
    public validateDeletion(kind: RecordKind, id: string, data: FinancialData): void {
        for (const [field, target] of Object.entries(this.fields)) {
            if (kind === target && RecordCatalog.kinds.some((key: RecordKind): boolean => data[key].some((record): boolean => record.id !== id && (record as unknown as RecordValues)[field] === id))) {
                throw new Error('Este cadastro está vinculado a outros registros.');
            }
        }
    }
}
