import type { ReactElement } from 'react';
import { FormatService } from '../services/formatService';
import { Section } from '../components/section';
import { Chart } from '../components/barChart';
import { useListPagination } from '../components/listPagination';
import { useListOrder } from '../components/listOrder';
import type { PageContext } from './pageContext';
export function GoalsPage(context: PageContext): ReactElement {
    const { model, action, add, metric } = context;
    const [sorted, order, sortKey] = useListOrder(model.goals, [
        { label: 'Meta', value: goal => goal.name },
        { label: 'Prazo', value: goal => goal.deadline },
        { label: 'Objetivo', value: goal => goal.target },
        { label: 'Aporte mensal', value: goal => goal.required }
    ]);
    const [visible, pagination] = useListPagination(sorted, sortKey);
    return <Section title={<>Metas e aportes</>} action={add('goals')}>
        {order}
        {visible.map(g => <article className="goal" key={g.id}>
            <header>
                <h3>
                    {g.name}
                </h3>
                {action('goals', g)}
            </header>
            <div className="metrics">
                {metric('Saldo vinculado', FormatService.money(g.capital))}
                {metric('Objetivo', FormatService.money(g.target))}
                {metric('Aporte mensal estimado', FormatService.money(g.required), g.overdue ? 'Prazo vencido' : `${g.months} meses`)}
            </div>
            <progress value={Math.min(g.capital, g.target)} max={g.target}/>
            <Chart rows={g.series.filter((x, i) => i % Math.max(1, Math.ceil(g.months / 12)) === 0 || i === g.months)} keys={[{ key: 'value', label: 'Saldo líquido', color: 'income' }, { key: 'principal', label: 'Capital', color: 'principal' }]}/>
        </article>)}
        {pagination}
        <p className="muted">Estimativa com taxa constante e aportes mensais ao fim do período; IR aproximado por idade do aporte, sem IOF, taxas, inflação ou reinvestimento após vencimento. Saldo atual é tratado como novo principal; não é extrato real.</p>
    </Section>;
}
