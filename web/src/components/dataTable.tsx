import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { compareValues } from './listOrder';
import { useListPagination } from './listPagination';

function sortValue(cell: ReactNode): string | number {
    if (typeof cell === 'number') {
        return cell;
    }
    if (typeof cell !== 'string') {
        return '';
    }
    const numeric = cell.match(/^\s*([+−-]?)\s*(?:R\$\s*)?(\d[\d.]*,?\d*)\s*(?:%.*)?$/u);
    if (!numeric) {
        return cell;
    }
    return Number(numeric[2].replaceAll('.', '').replace(',', '.')) * (/[-−]/u.test(numeric[1]) ? -1 : 1);
}

export interface TableColumn<T> {
    label: string;
    render: (row: T) => ReactNode;
    sortBy?: (row: T) => string | number;
}

interface SortableTableProps<T> {
    columns: TableColumn<T>[];
    rows: T[];
    rowKey: (row: T) => string | number;
    pageKey?: string;
}

export function SortableTable<T>({ columns, rows, rowKey, pageKey = '' }: SortableTableProps<T>): ReactElement {
    const [sort, setSort] = useState<{ column: number; descending: boolean } | null>(null);
    const orderBy = sort && columns[sort.column]?.sortBy;
    const sorted = useMemo(() => {
        if (!orderBy) {
            return rows;
        }
        const direction = sort?.descending ? -1 : 1;
        return rows.map(row => ({ row, value: orderBy(row) }))
            .sort((first, second) => compareValues(first.value, second.value) * direction)
            .map(item => item.row);
    }, [rows, orderBy, sort?.descending]);
    const [visible, pagination] = useListPagination(sorted, JSON.stringify([pageKey, sort]));

    return <div>
        <div className="tablewrap">
            <table>
                <thead>
                    <tr>{columns.map(({ label, sortBy }, index) => {
                        const active = sortBy && sort?.column === index;
                        const descending = active && sort.descending;
                        const nextDirection = active && !descending ? 'decrescente' : 'crescente';
                        return <th key={label} scope="col" aria-sort={active ? descending ? 'descending' : 'ascending' : undefined}>
                            {sortBy ? <button type="button" className="table-sort" aria-label={`Ordenar por ${label}, ${nextDirection}`}
                                onClick={() => setSort({ column: index, descending: Boolean(active && !descending) })}>
                                {label} <span aria-hidden="true">{active ? descending ? '↓' : '↑' : '↕'}</span>
                            </button> : label}
                        </th>;
                    })}</tr>
                </thead>
                <tbody>
                    {visible.length ? visible.map(row => <tr key={rowKey(row)}>
                        {columns.map(({ label, render }) => <td key={label}>{render(row)}</td>)}
                    </tr>) : <tr><td colSpan={columns.length}>Nenhum registro.</td></tr>}
                </tbody>
            </table>
        </div>
        {pagination}
    </div>;
}

export interface TableProps {
    heads: string[];
    rows: ReactNode[][];
    pageKey?: string;
}

export function Table({ heads, rows, pageKey }: TableProps): ReactElement {
    const indexedRows = rows.map((cells, index) => ({ cells, index }));
    const columns: TableColumn<typeof indexedRows[number]>[] = heads.map((label, index) => ({
        label,
        render: row => row.cells[index],
        sortBy: /^aç(ão|ões)$/iu.test(label) ? undefined : row => sortValue(row.cells[index])
    }));
    return <SortableTable columns={columns} rows={indexedRows} rowKey={row => row.index} pageKey={pageKey}/>;
}
