import type { ReactElement } from 'react';
import { Section } from '../components/section';
import type { PageContext } from './pageContext';
export function TransactionsPage(context: PageContext): ReactElement {
    const { data, action, add, rowTable } = context;
    return <Section title={<>Movimentações cadastradas</>} action={add('transactions')}>
        {rowTable(data.transactions, true)}
    </Section>;
}
