import type { ReactElement, ReactNode } from 'react';
import type { Transaction, FinancialRecord, Occurrence, RecordKind } from '../../../shared/types';
import { kinds } from '../config/menu';
import { FormatService } from '../services/formatService';
import { SortableTable, type TableColumn } from './dataTable';

interface TransactionTableProps {
    rows: Occurrence[];
    includeActions?: boolean;
    action: (kind: RecordKind, record: FinancialRecord) => ReactElement;
    categoryName?: (categoryId?: string) => string;
    actionForOccurrence?: (item: Occurrence) => ReactNode;
    pageKey?: string;
}

export function TransactionTable({ rows, includeActions = false, action, categoryName, actionForOccurrence, pageKey }: TransactionTableProps): ReactElement {
    const status = (item: Transaction) => item.status === 'paid' ? 'Pago' : 'Previsto';
    const column = (label: string, value: (item: Occurrence) => string): TableColumn<Occurrence> =>
        ({ label, render: value, sortBy: value });
    const columns = [
        column('Data', item => item.date),
        column('Descrição', item => item.name),
        column('Tipo', item => kinds[item.kind])
    ];
    if (categoryName) {
        columns.push(column('Categoria', item => categoryName(item.categoryId)), {
            label: 'Parcelas',
            render: item => item.part ? `${item.part}/${item.parts}` : item.parts > 1 ? item.parts : '—',
            sortBy: item => item.part ?? (item.parts || 1)
        });
    }
    columns.push({ label: 'Valor', render: item => FormatService.money(item.amount), sortBy: item => item.amount }, column('Status', status));
    if (includeActions) {
        columns.push({ label: 'Ações', render: actionForOccurrence ?? (item => action('transactions', item)) });
    }
    return <SortableTable columns={columns} rows={rows} rowKey={item => item.id} pageKey={pageKey}/>;
}
