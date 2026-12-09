import type { ReactElement } from 'react';
import { FormatService } from '../services/formatService';
import { Section } from '../components/section';
import { Table } from '../components/dataTable';
import type { PageContext } from './pageContext';
export function CategoriesPage(context: PageContext): ReactElement {
    const { data, get, action, add, categorySpend } = context;
    return <Section title={<>Categorias e subcategorias</>} action={add('categories')}>
        <Table heads={['Nome', 'Principal', 'Gasto no mês', 'Ações']} rows={data.categories.map(c => [c.name, get('categories', c.parent), FormatService.money(categorySpend(c.id)), action('categories', c)])}/>
    </Section>;
}
