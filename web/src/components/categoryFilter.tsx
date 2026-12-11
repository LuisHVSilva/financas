import type { ReactElement } from 'react';
import type { Category } from '../../../shared/types';
import { Field } from './field';

export function CategoryFilter({ categories, value, onChange }: {
    categories: Category[];
    value: string;
    onChange: (value: string) => void;
}): ReactElement {
    return <Field label="Categoria">
        <select value={value} onChange={event => onChange(event.target.value)}>
            <option value="">Todas</option>
            <option value="uncategorized">Sem categoria</option>
            {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
    </Field>;
}
