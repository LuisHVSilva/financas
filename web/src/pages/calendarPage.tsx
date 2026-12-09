import type { ReactElement } from 'react';
import { CivilCalendar } from '../../../shared/finance';
import { FormatService } from '../services/formatService';
import { Button } from '../components/button';
import { Section } from '../components/section';
import { Table } from '../components/dataTable';
import type { PageContext } from './pageContext';
export function CalendarPage(context: PageContext): ReactElement {
    const { period, items, edit } = context;
    return <Section title={<>Agenda de {period}</>}>
        <Table heads={['Data', 'Descrição', 'Valor', 'Situação', 'Ação']} rows={items.map(t => [t.date, t.name, FormatService.money(t.amount), t.status === 'paid' ? 'Pago' : 'Previsto', t.recurring ? <Button className="quiet" onClick={() => edit('transactions', {
            ...t, id: undefined, date: t.occurrenceDate, parts: 1, firstMonth: t.method === 'credit' ? CivilCalendar.month(t.date) : '', status: 'paid'
        })}>Registrar ocorrência</Button> : t.sourceId ? 'Fatura' : t.status === 'planned' ? <Button className="quiet" onClick={() => edit('transactions', { ...t, status: 'paid' })}>Confirmar</Button> : '—'])}/>
    </Section>;
}
