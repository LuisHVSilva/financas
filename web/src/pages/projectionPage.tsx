import type { ReactElement } from 'react';
import { FormatService } from '../services/formatService';
import { Section } from '../components/section';
import { Table } from '../components/dataTable';
import { Chart } from '../components/barChart';
import type { PageContext } from './pageContext';
export function ProjectionPage(context: PageContext): ReactElement {
    const { model } = context;
    return <Section title={<>Próximos 12 meses</>}>
        <Chart rows={model.totals} keys={[{ key: 'income', label: 'Receitas', color: 'income' }, { key: 'expense', label: 'Despesas', color: 'expense' }]}/>
        <Table heads={['Mês', 'Receitas', 'Despesas', 'Aporte planejado', 'Margem', 'Disponível']} rows={model.totals.map(t => [t.month, FormatService.money(t.income), FormatService.money(t.expense), FormatService.money(t.planned), FormatService.money(t.reserve), FormatService.money(t.available)])}/>
    </Section>;
}
