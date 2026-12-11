import type { ReactElement } from 'react';
import { expenseSettlement, expenseTotal } from '../../../shared/engines/spendingAnalysis';
import { FormatService } from '../services/formatService';
import { Section } from '../components/section';
import { Table } from '../components/dataTable';
import type { PageContext } from './pageContext';

export function BudgetsPage({ data, expenses, period, get, action, add }: PageContext): ReactElement {
    const isPaid = expenseSettlement(expenses, data.transactions);
    const money = FormatService.money;
    return <Section title={`Orçamentos por categoria · ${period}`} action={add('budgets')}>
        <Table heads={['Orçamento', 'Categoria', 'Limite', 'Pago', 'Gasto projetado', 'Saldo projetado', 'Ações']} rows={data.budgets.filter(budget => budget.categoryId).map(budget => {
            const rows = expenses.filter(item => item.categoryId === budget.categoryId);
            const projected = expenseTotal(rows);
            return [budget.name, get('categories', budget.categoryId), money(budget.amount),
                money(expenseTotal(rows.filter(isPaid))), money(projected), money(budget.amount - projected), action('budgets', budget)];
        })}/>
    </Section>;
}
