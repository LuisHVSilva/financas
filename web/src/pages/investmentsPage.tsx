import type { ReactElement } from 'react';
import { FormatService } from '../services/formatService';
import { Section } from '../components/section';
import { Table } from '../components/dataTable';
import type { PageContext } from './pageContext';
export function InvestmentsPage(context: PageContext): ReactElement {
    const { data, cdi, action, add, balance, rate } = context;
    return <Section title={<>Carteira de investimentos</>} action={add('investments')}>
        <p>CDI: {cdi.value ?? 'indisponível'}% a.a. · {cdi.date || 'Sem atualização'} · {cdi.source}</p>
        <Table heads={['Ativo', 'Instituição', 'Saldo conciliado', 'Taxa', 'Ações']} rows={data.investments.map(i => [i.name, i.institution, FormatService.money(i.balance), `${i.rate}% ${i.index}`, action('investments', i)])}/>
        <p className="muted">Aportes são registrados em Lançamentos. Atualize o saldo bruto com a posição real do banco para conciliar; não há integração bancária.</p>
    </Section>;
}
