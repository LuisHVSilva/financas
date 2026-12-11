import type { ReactElement } from 'react';
import { CivilCalendar, OccurrenceEngine } from '../../../shared/finance';
import { expenseTotal } from '../../../shared/engines/spendingAnalysis';
import { FormatService } from '../services/formatService';
import { Section } from '../components/section';
import { Table } from '../components/dataTable';
import { Button } from '../components/button';
import type { PageContext } from './pageContext';
export function RecurrencesPage(context: PageContext): ReactElement {
    const { data, action, add, edit, period, items, metric, get } = context;
    const charges = items.filter(item => item.kind === 'expense' && item.recurrenceId);
    const nextMonth = CivilCalendar.addMonth(period, 1);
    const nextCharges = OccurrenceEngine.occurrences(data, nextMonth, 1).filter(item => item.kind === 'expense' && item.recurrenceId);
    const latest = new Map<string, number>();
    const upcoming = [...charges, ...nextCharges];
    const history = data.transactions.filter(item => item.kind === 'expense' && item.recurrenceId && item.status === 'paid')
        .sort((a, b) => (a.occurrenceDate || a.date).localeCompare(b.occurrenceDate || b.date));
    let historyIndex = 0;
    const changes = new Map<string, number>();
    for (const charge of [...upcoming].sort((a, b) => (a.occurrenceDate || a.date).localeCompare(b.occurrenceDate || b.date))) {
        const date = charge.occurrenceDate || charge.date;
        while (historyIndex < history.length) {
            const previous = history[historyIndex];
            const previousDate = previous.occurrenceDate || previous.date;
            if (previousDate >= date) {break;}
            if (previous.recurrenceId) {latest.set(previous.recurrenceId, previous.amount);}
            historyIndex++;
        }
        const previous = latest.get(charge.recurrenceId ?? '');
        if (previous !== undefined) {changes.set(charge.id, charge.amount - previous);}
    }
    const rows = (kind: 'income' | 'expense') => data.recurrences.filter(r => r.kind === kind).map(r => [r.name, FormatService.money(r.amount), `${r.interval} mês(es)`, r.active ? 'Sim' : 'Não', action('recurrences', r)]);
    return <>
        <Section title="Calendário de despesas recorrentes">
            <div className="metrics">
                {metric(`Total em ${period}`, FormatService.money(expenseTotal(charges)))}
                {metric(`Total em ${nextMonth}`, FormatService.money(expenseTotal(nextCharges)))}
            </div>
            <p className="muted">A variação compara cada valor à última cobrança registrada como paga da mesma recorrência.</p>
            <Table heads={['Data', 'Cobrança', 'Categoria', 'Valor', 'Variação', 'Registro']}
                rows={upcoming.map(charge => [
                    charge.date, charge.name, charge.categoryId ? get('categories', charge.categoryId) : 'Sem categoria',
                    FormatService.money(charge.amount), changes.has(charge.id) ? FormatService.money(changes.get(charge.id) ?? 0) : '—',
                    charge.recurring ? 'Previsto' : 'Registrado'
                ])}/>
        </Section>
        <Section title={<>Receitas recorrentes</>} action={<div className="actions">
            <Button onClick={() => edit('recurrences', { name: 'Salário CLT', kind: 'income' })}>+ Salário CLT</Button>
            <Button onClick={() => edit('recurrences', { name: 'Receita PJ', kind: 'income' })}>+ Receita PJ</Button>
        </div>}>
            <p className="muted">Cadastre cada fonte de receita separadamente. Os valores são incluídos nas projeções a partir da data de início.</p>
            <Table heads={['Descrição', 'Valor', 'Intervalo', 'Ativa', 'Ações']} rows={rows('income')}/>
        </Section>
        <Section title={<>Despesas recorrentes</>} action={add('recurrences')}>
            <Table heads={['Descrição', 'Valor', 'Intervalo', 'Ativa', 'Ações']} rows={rows('expense')}/>
            <p className="muted">No calendário, registre a ocorrência efetiva para não duplicar valores.</p>
        </Section>
    </>;
}
