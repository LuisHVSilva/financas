import { useMemo, useState, type ReactElement } from 'react';
import { CivilCalendar, OccurrenceEngine } from '../../../shared/finance';
import { FormatService } from '../services/formatService';
import { expenseSettlement, expenseTotal, matchesCategory } from '../../../shared/engines/spendingAnalysis';
import { CategoryFilter } from '../components/categoryFilter';
import { Field } from '../components/field';
import { Table } from '../components/dataTable';
import type { PageContext } from './pageContext';

const colors = ['#6750a4', '#d67846', '#378c78', '#477db2', '#c05275', '#a18b35', '#6c83a1', '#a765a0'];

const monthDistance = (first: string, last: string) =>
    (Number(last.slice(0, 4)) - Number(first.slice(0, 4))) * 12 + Number(last.slice(5)) - Number(first.slice(5));

export function InstallmentsPage({ data, period, setPeriod, get, action }: PageContext): ReactElement {
    const [category, setCategory] = useState('');
    const [scope, setScope] = useState('all');
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const listKey = JSON.stringify([period, category, scope]);
    const nextMonth = CivilCalendar.addMonth(period, 1);
    const schedule = useMemo(() => {
        const cards = new Map(data.cards.map(card => [card.id, card]));
        return data.transactions.flatMap(transaction => {
            if (transaction.method !== 'credit' || transaction.kind !== 'expense' || !(transaction.parts > 1)) {return [];}
            const card = cards.get(transaction.cardId || '');
            if (!card) {return [];}
            const first = transaction.firstMonth || CivilCalendar.invoiceMonth(transaction.date, card);
            return [{ transaction, first, last: CivilCalendar.addMonth(first, transaction.parts - 1) }];
        });
    }, [data.cards, data.transactions]);
    const lastScheduled = schedule.reduce((latest, entry) => entry.last > latest ? entry.last : latest, nextMonth);
    const occurrences = useMemo(() => OccurrenceEngine.occurrences(data, period, monthDistance(period, lastScheduled) + 1),
        [data, period, lastScheduled]);
    const isPaid = expenseSettlement(occurrences, data.transactions);
    const entries = schedule.filter(({ transaction, first, last }) => matchesCategory(transaction, category)
        && (scope === 'all' || (scope === 'month' && first <= period && last >= period)
            || (scope === 'ending' && last === period) || (scope === 'starting' && first === nextMonth)));
    const byId = new Map(entries.map((entry, colorIndex) => [entry.transaction.id, { ...entry, colorIndex }]));
    const remaining = new Map<string, number>();
    const segmentsByMonth = new Map<string, { entry: typeof entries[number]; item: typeof occurrences[number]; colorIndex: number }[]>();
    const details = [];
    let thisMonthTotal = 0;
    let nextMonthTotal = 0;
    let starting = 0;
    let ending = 0;
    for (const item of occurrences) {
        const entry = item.sourceId && item.part ? byId.get(item.sourceId) : undefined;
        if (!entry) {continue;}
        const month = CivilCalendar.month(item.date);
        const paid = isPaid(item);
        if (month === (scope === 'starting' ? nextMonth : period)) {details.push({ item, entry, paid });}
        if (month === period) {thisMonthTotal += item.amount;}
        if (month === nextMonth) {nextMonthTotal += item.amount;}
        if (month === nextMonth && entry.first === nextMonth) {starting += item.amount;}
        if (month === period && entry.last === period) {ending += item.amount;}
        if (paid) {continue;}
        remaining.set(entry.transaction.id, (remaining.get(entry.transaction.id) ?? 0) + item.amount);
        const segments = segmentsByMonth.get(month) ?? [];
        segments.push({ entry, item, colorIndex: entry.colorIndex });
        segmentsByMonth.set(month, segments);
    }
    const total = [...remaining.values()].reduce((sum, amount) => sum + amount, 0);
    const lastMonth = [...segmentsByMonth.keys()].at(-1);
    const lastChartMonth = lastMonth && lastMonth > nextMonth ? lastMonth : nextMonth;
    const months = Array.from({ length: monthDistance(period, lastChartMonth) + 1 }, (_, index) => {
        const month = CivilCalendar.addMonth(period, index);
        const segments = segmentsByMonth.get(month) ?? [];
        return { month, segments, total: expenseTotal(segments.map(segment => segment.item)) };
    });
    const selected = months.flatMap(month => month.segments.map(segment => ({ ...segment, month })))
        .find(segment => segment.item.id === selectedId);
    const nextChange = nextMonthTotal - thisMonthTotal;
    const maximum = Math.max(1, ...months.map(month => month.total));
    const monthLabel = (month: string): string => new Intl.DateTimeFormat('pt-BR', { month: 'short', year: '2-digit', timeZone: 'UTC' }).format(new Date(`${month}-01T12:00:00Z`)).replace('.', '');
    return <div className="installments-layout">
        <section className="installments-list">
            <header><div><h2>Parcelamentos</h2><p>Compras parceladas cadastradas</p></div></header>
            <div className="analysis-filters">
                <Field label="Mês da parcela">
                    <input type="month" value={period} onChange={event => {
                        if (event.target.value) {
                            setPeriod(event.target.value);
                            if (scope === 'all') {
                                setScope('month');
                            }
                        }
                    }}/>
                </Field>
                <CategoryFilter categories={data.categories} value={category} onChange={setCategory}/>
                <Field label="Exibir compras">
                    <select value={scope} onChange={event => setScope(event.target.value)}>
                        <option value="all">Todas</option>
                        <option value="month">Com parcela em {period}</option>
                        <option value="ending">Terminam em {period}</option>
                        <option value="starting">Começam em {nextMonth}</option>
                    </select>
                </Field>
            </div>
            <div className="installments-scroll">
                <Table pageKey={listKey} heads={['Compra', 'Categoria', 'Parcelas', 'Primeira fatura', 'Última fatura', 'Restante previsto', 'Ações']}
                    rows={entries.map(({ transaction, first, last }) => [
                        transaction.name, transaction.categoryId ? get('categories', transaction.categoryId) : 'Sem categoria',
                        transaction.parts, first, last, FormatService.money(remaining.get(transaction.id) ?? 0), action('transactions', transaction)
                    ])}/>
                <h3>Parcelas de {scope === 'starting' ? nextMonth : period}</h3>
                <Table pageKey={listKey} heads={['Compra', 'Categoria', 'Vencimento', 'Parcela', 'Valor', 'Situação', 'Ações']}
                    rows={details.map(({ item, entry, paid }) => [
                        item.name, item.categoryId ? get('categories', item.categoryId) : 'Sem categoria',
                        item.date, `${item.part}/${item.parts}`, FormatService.money(item.amount),
                        paid ? 'Fatura quitada' : 'Em aberto', action('transactions', entry.transaction)
                    ])}/>
            </div>
        </section>
        <section className="installments-chart">
            <header><div><h2>Parcelas por mês</h2><p>Acompanhe seus compromissos ao longo do tempo</p></div></header>
            <div className="installments-chart-content">
                <div className="installments-summary"><div><span>Saldo restante previsto</span><strong>{FormatService.money(total)}</strong><small>A partir de {monthLabel(period)}</small></div><div><span>Última fatura</span><strong>{lastMonth ? monthLabel(lastMonth) : '—'}</strong><small>Última com saldo previsto</small></div></div>
                <p className="muted">Total de parcelas em {monthLabel(period)}: {FormatService.money(thisMonthTotal)} · {monthLabel(nextMonth)}: {FormatService.money(nextMonthTotal)}.
                    Variação de {FormatService.money(nextChange)}. Começam {FormatService.money(starting)} no próximo mês e terminam {FormatService.money(ending)} neste mês.</p>
                {months.length > 0 && <div className="installments-chart-caption"><span>Parcelas em aberto por mês</span><span>Deslize para ver os próximos meses →</span></div>}
                {months.length > 0 && <div className="installments-bars-scroll"><div className="installments-bars" aria-label="Parcelas previstas por mês">
                    {months.map(month => <div className="installments-month" key={month.month}>
                        <div className="installments-month-total">{FormatService.money(month.total)}</div>
                        <div className="installments-bar-space"><div className="installments-stack" style={{ height: `${month.total / maximum * 100}%` }}>
                            {month.segments.map(({ entry, item, colorIndex }) => {
                                const label = `${item.name}, parcela ${item.part} de ${entry.transaction.parts}: ${FormatService.money(item.amount)} em ${month.month}`;
                                return <button key={item.id} type="button" className="installments-segment" style={{ height: `${item.amount / month.total * 100}%`, backgroundColor: colors[colorIndex % colors.length] }} aria-label={label} onMouseEnter={() => setSelectedId(item.id)} onMouseLeave={() => setSelectedId(null)} onFocus={() => setSelectedId(item.id)} onBlur={() => setSelectedId(null)} onClick={() => { setPeriod(month.month); setScope('month'); }} />;
                            })}
                        </div></div><button type="button" className="quiet installment-month-button" aria-pressed={month.month === period} onClick={() => { setPeriod(month.month); setScope('month'); }}>{monthLabel(month.month)}</button>
                    </div>)}
                </div></div>}
                <div className="installments-detail" aria-live="polite">{selected ? <><span className="installments-detail-label">DETALHE DA PARCELA</span><strong>{selected.item.name} <span>· {selected.item.part}/{selected.item.parts}</span></strong><span>{monthLabel(selected.month.month)} · {FormatService.money(selected.item.amount)} · {(selected.item.amount / selected.month.total * 100).toFixed(1)}% do mês</span></> : <><span className="installments-detail-label">EXPLORE O GRÁFICO</span><span>{total ? 'Selecione um mês para ver as parcelas na listagem.' : 'Não há saldo restante previsto para este período.'}</span></>}</div>
            </div>
        </section>
    </div>;
}
