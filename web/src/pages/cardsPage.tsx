import type { ReactElement } from 'react';
import { CivilCalendar } from '../../../shared/finance';
import { FormatService } from '../services/formatService';
import { cardLabel } from '../services/cardLabel';
import { Button } from '../components/button';
import { CardVisual } from '../components/cardVisual';
import { Section } from '../components/section';
import type { PageContext } from './pageContext';
export function CardsPage(context: PageContext): ReactElement {
    const { data, period, expenses, edit, action, add, cardTotal, cardPaid, metric, rowTable } = context;
    return <Section title={<>Cartões · fatura {period}</>} action={add('cards')}>
        <div className="cards-grid">
            {data.cards.map(c => <div className="metric card-entry" key={c.id}>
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
        <h3>Compras na fatura</h3>
        {rowTable(expenses.filter(x => x.method === 'credit'))}
    </Section>;
}
