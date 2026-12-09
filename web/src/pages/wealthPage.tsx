import type { ReactElement } from 'react';
import { CivilCalendar, OccurrenceEngine } from '../../../shared/finance';
import { FormatService } from '../services/formatService';
import { Section } from '../components/section';
import type { PageContext } from './pageContext';
export function WealthPage(context: PageContext): ReactElement {
    const { data, period, balance, metric } = context;
    return <Section title={<>Posição patrimonial atual</>}>
        {(() => {
        const cash = data.accounts.reduce((s, a) => s + balance(a), 0), assets = data.investments.reduce((s, i) => s + i.balance, 0), debt = OccurrenceEngine.occurrences(data, period, 120).filter(t => t.kind === 'expense' && t.method === 'credit' && !data.transactions.some(p => p.kind === 'invoicePayment' && p.cardId === t.cardId && p.invoiceMonth === CivilCalendar.month(t.date) && p.status === 'paid')).reduce((s, t) => s + t.amount, 0);
        return <div className="metrics">
                {metric('Saldo em contas', FormatService.money(cash))}
                {metric('Investimentos conciliados', FormatService.money(assets))}
                {metric('Crédito futuro estimado', FormatService.money(debt))}
                {metric('Patrimônio líquido estimado', FormatService.money(cash + assets - debt))}
            </div>;
    })()}
        <p className="muted">Posição parcial: não inclui outros bens, dívidas não cadastradas ou histórico de saldos patrimoniais.</p>
    </Section>;
}
