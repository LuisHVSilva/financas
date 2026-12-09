import type { ReactElement } from 'react';
import { BudgetEngine, CivilCalendar } from '../../../shared/finance';
import { FormatService } from '../services/formatService';
import { Section } from '../components/section';
import { LineChart } from '../components/lineChart';
import type { PageContext } from './pageContext';

export function DashboardPage(context: PageContext): ReactElement {
    const { data, model, cur, period, rate, margin, expenses, balance, metric, rowTable, categorySpend } = context;
    const previous = BudgetEngine.overview(data, CivilCalendar.addMonth(period, -1), 1, rate, margin).totals[0];
    const recurring = expenses.filter(item => item.recurring || item.recurrenceId).reduce((sum, item) => sum + item.amount, 0);
    const variable = Math.max(0, cur.expense - recurring - expenses.filter(item => !item.recurring && !item.recurrenceId && item.parts > 1).reduce((sum, item) => sum + item.amount, 0));
    const budgetStatus = data.budgets.map(budget => ({ ...budget, spent: categorySpend(budget.categoryId) }));
    const exceeded = budgetStatus.filter(budget => budget.spent > budget.amount);
    const difference = cur.expense - previous.expense;
    const goalRemaining = model.goals.reduce((sum, goal) => sum + Math.max(0, goal.target - goal.capital), 0);
    const nextDeficit = model.totals.find(item => item.available < 0);
    const highestCategory = Object.entries(expenses.reduce<Record<string, number>>((totals, item) => {
        const key = item.categoryId || ''; totals[key] = (totals[key] || 0) + item.amount; return totals;
    }, {})).sort((a, b) => b[1] - a[1])[0];
    const categoryName = highestCategory ? data.categories.find(category => category.id === highestCategory[0])?.name || 'Sem categoria' : '';
    return <>
        <div className="metrics dashboard-metrics">
            {metric('Disponível após metas e margem', FormatService.money(cur.available), 'Estimativa para o mês selecionado')}
            {metric('Receitas do mês', FormatService.money(cur.income), 'Inclui salários e receitas recorrentes')}
            {metric('Despesas do mês', FormatService.money(cur.expense), `Mês anterior: ${FormatService.money(previous.expense)}`)}
            {metric('Gastos recorrentes', FormatService.money(recurring), 'Recorrências previstas e vinculadas')}
            {metric('Parcelas do mês', FormatService.money(cur.installments), 'Incluídas nas despesas')}
            {metric('Outros gastos', FormatService.money(variable), 'Sem recorrências ou parcelamentos')}
            {metric('Falta para as metas', data.goals.length ? FormatService.money(goalRemaining) : '—', data.goals.length ? 'Objetivos menos saldos vinculados' : 'Cadastre uma meta')}
            {metric('Orçamentos excedidos', data.budgets.length ? String(exceeded.length) : '—', data.budgets.length ? `${data.budgets.length} orçamentos cadastrados` : 'Cadastre um orçamento')}
            {metric('Saldo em contas', FormatService.money(data.accounts.reduce((sum, account) => sum + balance(account), 0)))}
        </div>
        <Section title={<>O que merece atenção</>}>
            <div className="insight-list">
                <p>{difference === 0 ? 'As despesas previstas são iguais às do mês anterior.' : `As despesas previstas ${difference > 0 ? 'aumentaram' : 'diminuíram'} ${FormatService.money(Math.abs(difference))} em relação ao mês anterior.`}</p>
                {highestCategory && <p>Maior categoria de gasto: <strong>{categoryName}</strong>, com {FormatService.money(highestCategory[1])} no mês.</p>}
                {nextDeficit ? <p className="notice">Em {nextDeficit.month}, o valor disponível previsto fica negativo em {FormatService.money(-nextDeficit.available)} após metas e margem.</p> : <p>{model.rows.length ? 'Nenhum mês com déficit previsto no horizonte de 12 meses.' : 'Cadastre receitas e despesas para acompanhar o risco de déficit.'}</p>}
                {exceeded.map(budget => <p className="notice" key={budget.id}>{budget.name}: {FormatService.money(budget.spent - budget.amount)} acima do orçamento.</p>)}
            </div>
        </Section>
        <Section title={<>Projeção financeira · próximos 12 meses</>}>
            <LineChart rows={model.totals}/>
            <p className="muted">Estimativa baseada em lançamentos, recorrências e parcelas cadastrados. O disponível desconta despesas, o maior valor entre aportes planejados e registrados, e a margem de segurança.</p>
        </Section>
        <Section title={<>Metas de gastos por categoria</>}>
            {budgetStatus.length ? budgetStatus.map(budget => <div className="budget" key={budget.id}><header><b>{budget.name}</b><span>{FormatService.money(budget.spent)} / {FormatService.money(budget.amount)}</span></header><progress value={Math.min(budget.spent, budget.amount)} max={budget.amount || 1}/><small>{budget.spent > budget.amount ? `${FormatService.money(budget.spent - budget.amount)} acima do limite` : `${FormatService.money(budget.amount - budget.spent)} disponíveis`}</small></div>) : <p className="muted">Cadastre orçamentos para acompanhar os limites por categoria.</p>}
        </Section>
        <Section title={<>Próximos compromissos</>}>
            {rowTable(model.rows.filter(item => item.date >= CivilCalendar.today() && item.kind === 'expense').slice(0, 10))}
        </Section>
    </>;
}
