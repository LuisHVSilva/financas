import type { ReactElement } from 'react';
import { CivilCalendar } from '../../../shared/finance';
import { FormatService } from '../services/formatService';
import { cardLabel } from '../services/cardLabel';
import { Button } from '../components/button';
import { CardVisual } from '../components/cardVisual';
import { Section } from '../components/section';
import { useListPagination } from '../components/listPagination';
import { useListOrder } from '../components/listOrder';
import type { PageContext } from './pageContext';
export function CardsPage(context: PageContext): ReactElement {
    const { data, period, expenses, edit, action, add, cardTotal, cardPaid, metric, rowTable } = context;
    const creditBudget = data.budgets.find(budget => budget.categoryId === '');
    const creditSpend = expenses.filter(item => item.method === 'credit').reduce((sum, item) => sum + item.amount, 0);
    const [sorted, order, sortKey] = useListOrder(data.cards, [
        { label: 'Cartão', value: cardLabel },
        { label: 'Fatura', value: cardTotal },
        { label: 'Limite', value: card => card.limit },
        { label: 'Vencimento', value: card => card.dueDay }
    ]);
    const [visible, pagination] = useListPagination(sorted, sortKey);
    return <Section title={<>Cartões · fatura {period}</>} action={add('cards')}>
        <div className="metric">
            <small>Meta mensal de gastos no crédito · todos os cartões</small>
            {creditBudget ? <>
                <strong>{FormatService.money(creditSpend)} / {FormatService.money(creditBudget.amount)}</strong>
                <progress value={Math.min(creditSpend, creditBudget.amount)} max={creditBudget.amount || 1}/>
                <small>{creditSpend > creditBudget.amount ? `${FormatService.money(creditSpend - creditBudget.amount)} acima da meta` : `${FormatService.money(creditBudget.amount - creditSpend)} disponíveis na meta`}</small>
                {action('budgets', creditBudget)}
            </> : <>
                <strong>{FormatService.money(creditSpend)} na fatura do mês</strong>
                <Button onClick={() => edit('budgets', { name: 'Meta geral de crédito', categoryId: '' })}>Definir meta mensal</Button>
            </>}
        </div>
        {order}
        <div className="cards-grid">
            {visible.map(c => <div className="metric card-entry" key={c.id}>
                <CardVisual name={c.name} holder={c.holder} network={c.network}/>
                <small>Fatura do mês</small>
                <strong>
                    {FormatService.money(cardTotal(c))}
                </strong>
                <small>Pago: {FormatService.money(cardPaid(c))} · Limite: {FormatService.money(c.limit)}</small>
                <small>Fecha dia {c.closeDay} · vence dia {c.dueDay}</small>
                {action('cards', c)}
                <Button onClick={() => edit('transactions', {
        kind: 'invoicePayment', method: 'pix', status: 'paid', cardId: c.id, invoiceMonth: period, amount: Math.max(0, cardTotal(c) - cardPaid(c)), name: 'Fatura ' + cardLabel(c), date: CivilCalendar.today(), parts: 1
    })}>Registrar pagamento</Button>
            </div>)}
        </div>
        {pagination}
        <h3>Compras na fatura</h3>
        {rowTable(expenses.filter(x => x.method === 'credit'))}
    </Section>;
}
