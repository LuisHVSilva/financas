import type { ReactElement } from 'react';
import { FormatService } from '../services/formatService';
import { Section } from '../components/section';
import { Table } from '../components/dataTable';
import { Button } from '../components/button';
import type { PageContext } from './pageContext';
export function RecurrencesPage(context: PageContext): ReactElement {
    const { data, action, add, edit } = context;
    const rows = (kind: 'income' | 'expense') => data.recurrences.filter(r => r.kind === kind).map(r => [r.name, FormatService.money(r.amount), `${r.interval} mês(es)`, r.active ? 'Sim' : 'Não', action('recurrences', r)]);
    return <>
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
