import type { ReactElement } from 'react';
import { FormatService } from '../services/formatService';
import { Section } from '../components/section';
import { Table } from '../components/dataTable';
import type { PageContext } from './pageContext';
export function AccountsPage(context: PageContext): ReactElement {
    const { data, action, add, balance } = context;
    return <Section title={<>Contas bancárias</>} action={add('accounts')}>
        <Table heads={['Conta', 'Saldo inicial', 'Saldo calculado', 'Ações']} rows={data.accounts.map(a => [a.name, FormatService.money(a.balance), FormatService.money(balance(a)), action('accounts', a)])}/>
        <p className="muted">Saldo inicial anterior aos lançamentos registrados; apenas movimentações pagas alteram o saldo.</p>
    </Section>;
}
