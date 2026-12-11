import { useState, type ReactElement } from 'react';

const collator = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });

export function compareValues(first: string | number, second: string | number): number {
    if (typeof first === 'number' && typeof second === 'number') {
        return first - second;
    }
    if (typeof first !== typeof second) {
        return typeof first === 'number' ? -1 : 1;
    }
    return collator.compare(String(first), String(second));
}

export interface SortColumn<T> {
    label: string;
    value: (item: T) => string | number;
}

export function useListOrder<T>(rows: T[], columns: SortColumn<T>[]): [T[], ReactElement, string] {
    const [order, setOrder] = useState('');
    const [index, direction] = order.split(':');
    const column = columns[Number(index)];
    const sorted = order && column ? [...rows].sort((a, b) => {
        const first = column.value(a);
        const second = column.value(b);
        const comparison = compareValues(first, second);
        return direction === 'desc' ? -comparison : comparison;
    }) : rows;

    return [sorted, <label className="list-order">Ordenar por
        <select value={order} onChange={event => setOrder(event.target.value)}>
            <option value="">Ordem padrão</option>
            {columns.flatMap(({ label }, position) => [
                <option key={position + ':asc'} value={position + ':asc'}>{label} ↑</option>,
                <option key={position + ':desc'} value={position + ':desc'}>{label} ↓</option>
            ])}
        </select>
    </label>, order];
}
