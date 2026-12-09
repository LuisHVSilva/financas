import type { ReactElement } from 'react';
import { FormatService } from '../services/formatService';
import { Section } from '../components/section';
import type { PageContext } from './pageContext';
export function BudgetsPage(context: PageContext): ReactElement {
    const { data, action, add, categorySpend } = context;
    return <Section title={<>Orçamentos por categoria</>} action={add('budgets')}>
        {data.budgets.map(b => <div className="budget" key={b.id}>
            <header>
                <b>
                    {b.name}
                </b>
                <span>{FormatService.money(categorySpend(b.categoryId))} / {FormatService.money(b.amount)}</span>
            </header>
            <progress value={Math.min(categorySpend(b.categoryId), b.amount)} max={b.amount || 1}/>
            {action('budgets', b)}
        </div>)}
    </Section>;
}
