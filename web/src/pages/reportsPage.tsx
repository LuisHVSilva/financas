import type { ReactElement } from 'react';
import { CivilCalendar, BudgetEngine } from '../../../shared/finance';
import { FormatService } from '../services/formatService';
import { Section } from '../components/section';
import { Table } from '../components/dataTable';
import type { PageContext } from './pageContext';
export function ReportsPage(context: PageContext): ReactElement {
    const { data, margin, period, expenses, categorySpend, rate } = context;
    return <Section title={<>Despesas por categoria · {period}</>}>
        <Table heads={['Categoria', 'Total']} rows={[...data.categories.map(c => [c.name, FormatService.money(categorySpend(c.id))]), ['Sem categoria', FormatService.money(expenses.filter(x => !x.categoryId).reduce((s, x) => s + x.amount, 0))]]}/>
        <h3>Histórico de 12 meses</h3>
        <Table heads={['Mês', 'Receitas', 'Despesas', 'Diferença']} rows={BudgetEngine.overview(data, CivilCalendar.addMonth(period, -11), 12, rate, margin).totals.map(t => [t.month, FormatService.money(t.income), FormatService.money(t.expense), FormatService.money(t.income - t.expense)])}/>
    </Section>;
}
