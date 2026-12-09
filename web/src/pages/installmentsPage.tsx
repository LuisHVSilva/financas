import { useState, type ReactElement } from 'react';
import { CivilCalendar, OccurrenceEngine, RecordCatalog } from '../../../shared/finance';
import { FormatService } from '../services/formatService';
import type { PageContext } from './pageContext';

const colors = ['#6750a4', '#d67846', '#378c78', '#477db2', '#c05275', '#a18b35', '#6c83a1', '#a765a0'];

export function InstallmentsPage({ data, period, action }: PageContext): ReactElement {
    const [selected, setSelected] = useState<{ name: string; amount: number; month: string; part: number; parts: number; total: number } | null>(null);
    const entries = data.transactions.filter(t => t.method === 'credit' && t.kind === 'expense' && t.parts > 1).map(t => {
        const card = data.cards.find(c => c.id === t.cardId);
        const first = t.firstMonth || (card ? CivilCalendar.invoiceMonth(t.date, card) : CivilCalendar.month(t.date));
        const last = CivilCalendar.addMonth(first, t.parts - 1);
        const monthsToLast = (Number(last.slice(0, 4)) - Number(period.slice(0, 4))) * 12 + Number(last.slice(5)) - Number(period.slice(5));
        const occurrences = OccurrenceEngine.occurrences({ ...RecordCatalog.empty(), cards: data.cards, transactions: [t] }, period, Math.max(1, monthsToLast + 1))
            .filter(x => !data.transactions.some(p => p.kind === 'invoicePayment' && p.cardId === t.cardId && p.invoiceMonth === CivilCalendar.month(x.date) && p.status === 'paid'));
        const rest = occurrences.reduce((sum, x) => sum + x.amount, 0);
        return { transaction: t, first, last, rest, occurrences };
    });
    const total = entries.reduce((sum, entry) => sum + entry.rest, 0);
    const lastMonth = entries.map(entry => entry.last).filter(month => month >= period).sort().at(-1);
    const monthCount = lastMonth ? (Number(lastMonth.slice(0, 4)) - Number(period.slice(0, 4))) * 12 + Number(lastMonth.slice(5)) - Number(period.slice(5)) + 1 : 0;
    const months = Array.from({ length: monthCount }, (_, index) => {
        const month = CivilCalendar.addMonth(period, index);
        const segments = entries.flatMap((entry, colorIndex) => entry.occurrences.filter(item => CivilCalendar.month(item.date) === month).map(item => ({ entry, item, colorIndex })));
        return { month, segments, total: segments.reduce((sum, segment) => sum + segment.item.amount, 0) };
    });
    const maximum = Math.max(1, ...months.map(month => month.total));
    const monthLabel = (month: string): string => new Intl.DateTimeFormat('pt-BR', { month: 'short', year: '2-digit', timeZone: 'UTC' }).format(new Date(`${month}-01T12:00:00Z`)).replace('.', '');
    return <div className="installments-layout">
        <section className="installments-list">
            <header><div><h2>Parcelamentos</h2><p>Compras parceladas cadastradas</p></div></header>
            <div className="installments-scroll">
                <table><thead><tr><th>Compra</th><th>Parcelas</th><th>Primeira fatura</th><th>Última fatura</th><th>Restante previsto</th><th>Ações</th></tr></thead>
                    <tbody>{entries.length ? entries.map(({ transaction, first, last, rest }) => <tr key={transaction.id}>
                        <td>{transaction.name}</td><td>{transaction.parts}</td><td>{first}</td><td>{last}</td><td>{FormatService.money(rest)}</td><td>{action('transactions', transaction)}</td>
                    </tr>) : <tr><td colSpan={6}>Nenhum parcelamento cadastrado.</td></tr>}</tbody>
                </table>
            </div>
        </section>
        <section className="installments-chart">
            <header><div><h2>Parcelas por mês</h2><p>Acompanhe seus compromissos ao longo do tempo</p></div></header>
            <div className="installments-chart-content">
                <div className="installments-summary"><div><span>Saldo restante previsto</span><strong>{FormatService.money(total)}</strong><small>A partir de {monthLabel(period)}</small></div><div><span>Última fatura</span><strong>{lastMonth ? monthLabel(lastMonth) : '—'}</strong><small>Fim dos parcelamentos</small></div></div>
                {months.length > 0 && <div className="installments-chart-caption"><span>Valor por mês</span><span>Deslize para ver os próximos meses →</span></div>}
                {months.length > 0 && <div className="installments-bars-scroll"><div className="installments-bars" aria-label="Parcelas previstas por mês">
                    {months.map(month => <div className="installments-month" key={month.month}>
                        <div className="installments-month-total">{FormatService.money(month.total)}</div>
                        <div className="installments-bar-space"><div className="installments-stack" style={{ height: `${month.total / maximum * 100}%` }}>
                            {month.segments.map(({ entry, item, colorIndex }) => {
                                const detail = { name: entry.transaction.name, amount: item.amount, month: month.month, part: item.part || 1, parts: entry.transaction.parts, total: month.total };
                                const label = `${detail.name}, parcela ${detail.part} de ${detail.parts}: ${FormatService.money(detail.amount)} em ${detail.month}`;
                                return <button key={item.id} type="button" className="installments-segment" style={{ height: `${item.amount / month.total * 100}%`, backgroundColor: colors[colorIndex % colors.length] }} aria-label={label} onMouseEnter={() => setSelected(detail)} onMouseLeave={() => setSelected(null)} onFocus={() => setSelected(detail)} onBlur={() => setSelected(null)} onClick={() => setSelected(detail)} />;
                            })}
                        </div></div><small>{monthLabel(month.month)}</small>
                    </div>)}
                </div></div>}
                <div className="installments-detail" aria-live="polite">{selected ? <><span className="installments-detail-label">DETALHE DA PARCELA</span><strong>{selected.name} <span>· {selected.part}/{selected.parts}</span></strong><span>{monthLabel(selected.month)} · {FormatService.money(selected.amount)} · {(selected.amount / selected.total * 100).toFixed(1)}% do mês</span></> : <><span className="installments-detail-label">EXPLORE O GRÁFICO</span><span>{total ? 'Passe o mouse ou toque em uma cor para ver a parcela correspondente.' : 'Não há saldo restante previsto para este período.'}</span></>}</div>
            </div>
        </section>
    </div>;
}
