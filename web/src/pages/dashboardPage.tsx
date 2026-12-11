import { useMemo, useState, type ReactElement } from 'react';
import { CivilCalendar, OccurrenceEngine } from '../../../shared/finance';
import { expenseTotal, matchesCategory, matchesInstallments, spendingComparison, spendingGroups, type InstallmentFilter as PaymentFilter } from '../../../shared/engines/spendingAnalysis';
import type { Occurrence } from '../../../shared/types';
import { FormatService } from '../services/formatService';
import { CategoryFilter } from '../components/categoryFilter';
import { InstallmentFilter } from '../components/installmentFilter';
import { Section } from '../components/section';
import { LineChart } from '../components/lineChart';
import type { PageContext } from './pageContext';

const money = FormatService.money;
const percent = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1, signDisplay: 'exceptZero' });
const categoryKey = (item: Occurrence) => item.categoryId || 'uncategorized';

export function DashboardPage(context: PageContext): ReactElement {
    const { data, model, cur, period, expenses, balance, metric, get } = context;
    const [category, setCategory] = useState('');
    const [payment, setPayment] = useState<PaymentFilter>('all');
    const today = CivilCalendar.today();
    const previousMonth = CivilCalendar.addMonth(period, -1);
    const priorExpenses = useMemo(() => OccurrenceEngine.occurrences(data, previousMonth, 1), [data, previousMonth]);
    const filtered = Boolean(category || payment !== 'all');
    const matches = (item: Occurrence) => item.kind === 'expense' && matchesCategory(item, category)
        && matchesInstallments(item, payment);
    const current = expenses.filter(matches);
    const previous = priorExpenses.filter(matches);
    const comparison = spendingComparison(current, previous, period, today);
    const groups = spendingGroups(comparison.current, comparison.previous, categoryKey);
    const displayed = groups.slice(0, 5);
    if (groups.length > 5) {
        const remainder = groups.slice(5);
        const current = remainder.reduce((sum, group) => sum + group.current, 0);
        const previous = remainder.reduce((sum, group) => sum + group.previous, 0);
        displayed.push({ id: '', current, previous, difference: current - previous });
    }
    const recurring = (item: Occurrence) => Boolean(item.recurring || item.recurrenceId);
    const installment = (item: Occurrence) => item.parts > 1;
    const other = (item: Occurrence) => !recurring(item) && !installment(item);
    const categoryName = (id: string) => id === 'uncategorized' ? 'Sem categoria' : get('categories', id);
    const budgetStatus = data.budgets.filter(budget => budget.categoryId && matchesCategory(budget, category)).map(budget => ({
        ...budget, spent: expenseTotal(expenses.filter(item => item.categoryId === budget.categoryId))
    }));
    const exceeded = budgetStatus.filter(budget => budget.spent > budget.amount);
    const goalRemaining = model.goals.reduce((sum, goal) => sum + Math.max(0, goal.target - goal.capital), 0);
    const projection = filtered ? model.totals.map(total => ({
        ...total, expense: expenseTotal(model.rows.filter(item => CivilCalendar.month(item.date) === total.month && matches(item)))
    })) : model.totals;
    const maximum = Math.max(1, ...displayed.flatMap(group => [group.current, group.previous]));

    return <>
        <Section title="Filtros de gastos">
            <div className="analysis-filters">
                <CategoryFilter categories={data.categories} value={category} onChange={setCategory}/>
                <InstallmentFilter value={payment} onChange={setPayment}/>
            </div>
        </Section>
        <div className="metrics dashboard-metrics">
            {!filtered && metric('Disponível após metas e margem', money(cur.available), 'Estimativa para o mês selecionado')}
            {!filtered && metric('Receitas do mês', money(cur.income))}
            {metric('Despesas do mês', money(expenseTotal(current)))}
            {metric('Gastos recorrentes', money(expenseTotal(current.filter(recurring))))}
            {metric('Parcelas do mês', money(expenseTotal(current.filter(installment))))}
            {metric('Outros gastos', money(expenseTotal(current.filter(other))))}
            {!filtered && metric('Falta para as metas', data.goals.length ? money(goalRemaining) : '—')}
            {payment === 'all' && metric('Orçamentos excedidos', String(exceeded.length))}
            {!filtered && metric('Saldo em contas', money(data.accounts.reduce((sum, account) => sum + balance(account), 0)))}
        </div>
        <Section title="Comparação de gastos por categoria">
            <div className="line-chart-legend">
                <span><i className="line-key line-key--expense"/>{period} até dia {comparison.through.slice(8)}</span>
                <span><i className="line-key line-key--available"/>{previousMonth} até dia {comparison.previousThrough.slice(8)}</span>
            </div>
            {displayed.length ? <div className="category-comparison">
                {displayed.map(group => <div className="category-comparison-group" key={group.id}>
                    <div className="category-comparison-heading">
                        <strong>{group.id ? categoryName(group.id) : 'Demais categorias'}</strong>
                        <span className="muted">{money(group.difference)}{group.previous ? ` (${percent.format(group.difference / group.previous)})` : ''}</span>
                    </div>
                    <div className="category-comparison-row" aria-label={`${period}: ${money(group.current)}`}>
                        <div className="category-comparison-track" aria-hidden="true"><i style={{ width: `${group.current / maximum * 100}%` }}/></div>
                        <span>{money(group.current)}</span>
                    </div>
                    <div className="category-comparison-row" aria-label={`${previousMonth}: ${money(group.previous)}`}>
                        <div className="category-comparison-track" aria-hidden="true"><i style={{ width: `${group.previous / maximum * 100}%` }}/></div>
                        <span>{money(group.previous)}</span>
                    </div>
                </div>)}
            </div> : <p className="muted">Nenhum gasto nos períodos comparados.</p>}
        </Section>
        <Section title={filtered ? 'Projeção de despesas · 12 meses' : 'Projeção financeira · próximos 12 meses'}>
            <LineChart rows={projection} expensesOnly={filtered}/>
        </Section>
    </>;
}
