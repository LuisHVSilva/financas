import type { ReactElement } from 'react';
import type { Transaction, FinancialRecord, RecordKind } from '../../../shared/types';
import { kinds } from '../config/menu';
import { FormatService } from '../services/formatService';
import { Table } from './dataTable';
interface TransactionTableProps {
    rows: Transaction[];
    includeActions?: boolean;
    action: (kind: RecordKind, record: FinancialRecord) => ReactElement;
}
export function TransactionTable({ rows, includeActions = false, action }: TransactionTableProps): ReactElement {
    return <Table heads={['Data', 'Descrição', 'Tipo', 'Valor', 'Status', ...(includeActions ? ['Ações'] : [])]} rows={rows.map((item: Transaction) => [item.date, item.name, kinds[item.kind], FormatService.money(item.amount), item.status === 'paid' ? 'Pago' : 'Previsto', ...(includeActions ? [action('transactions', item)] : [])])}/>;
}
