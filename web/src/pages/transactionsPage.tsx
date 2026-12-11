import { useMemo, useState, type ReactElement } from 'react';
import { expenseSettlement, matchesCategory, matchesInstallments, type InstallmentFilter as PaymentFilter } from '../../../shared/engines/spendingAnalysis';
import { CategoryFilter } from '../components/categoryFilter';
import { InstallmentFilter } from '../components/installmentFilter';
import { Field } from '../components/field';
import { Section } from '../components/section';
import { TransactionTable } from '../components/transactionTable';
import type { PageContext } from './pageContext';

export function TransactionsPage({ data, action, add, period, expenses }: PageContext): ReactElement {
    const [view, setView] = useState('registered');
    const [category, setCategory] = useState('');
    const [payment, setPayment] = useState<PaymentFilter>('all');
    const byId = useMemo(() => new Map(data.transactions.map(item => [item.id, item])), [data.transactions]);
    const categoryNames = useMemo(() => new Map(data.categories.map(item => [item.id, item.name])), [data.categories]);
    const isMonthly = view === 'expenses';
    const rows = useMemo(() => {
        const source = isMonthly ? expenses : data.transactions;
        const filtered = source.filter(item => matchesCategory(item, category) && matchesInstallments(item, payment));
        if (!isMonthly) {
            return filtered;
        }
        const isPaid = expenseSettlement(expenses, data.transactions);
        return filtered.map(item => item.status !== 'paid' && isPaid(item) ? { ...item, status: 'paid' as const } : item);
    }, [category, data.transactions, expenses, isMonthly, payment]);

    return <Section title="Lançamentos" action={add('transactions')}>
        <div className="analysis-filters">
            <Field label="Exibir">
                <select value={view} onChange={event => setView(event.target.value)}>
                    <option value="registered">Movimentações cadastradas</option>
                    <option value="expenses">Gastos de {period}</option>
                </select>
            </Field>
            <CategoryFilter categories={data.categories} value={category} onChange={setCategory}/>
            <InstallmentFilter value={payment} onChange={setPayment}/>
        </div>
        <TransactionTable rows={rows} includeActions action={action}
            categoryName={id => (id && categoryNames.get(id)) || 'Sem categoria'}
            pageKey={JSON.stringify([view, isMonthly ? period : '', category, payment])}
            actionForOccurrence={item => {
                const record = item.recurring ? undefined : byId.get(item.sourceId ?? item.id);
                return record ? action('transactions', record) : '—';
            }}/>
    </Section>;
}
