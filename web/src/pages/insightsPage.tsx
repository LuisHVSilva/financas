import type { ReactElement } from 'react';
import { FormatService } from '../services/formatService';
import { Section } from '../components/section';
import type { PageContext } from './pageContext';
export function InsightsPage(context: PageContext): ReactElement {
    const { data, model, cur, categorySpend } = context;
    return <Section title={<>Alertas e oportunidades</>}>
        {model.totals.filter(t => t.available < 0).map(t => <p key={t.month} className="notice">{t.month}: déficit previsto de {FormatService.money(-t.available)} após metas e margem.</p>)}
        {data.budgets.filter(b => b.categoryId && categorySpend(b.categoryId) > b.amount).map(b => <p key={b.id} className="notice">{b.name}: orçamento excedido em {FormatService.money(categorySpend(b.categoryId) - b.amount)}.</p>)}
        {model.totals.slice(1).map((t, i) => t.installments < model.totals[i].installments ? <p key={t.month}>Em {t.month}, parcelas reduzem {FormatService.money(model.totals[i].installments - t.installments)} em relação ao mês anterior.</p> : null)}
        <p>Saldo livre mensal: {FormatService.money(cur.available)}. Aportes requeridos: {FormatService.money(cur.planned)}.</p>
    </Section>;
}
