import { useState, type ReactElement } from 'react';
import { Button } from './button';

const pageSize = 20;

export function useListPagination<T>(items: T[], resetKey = ''): [T[], ReactElement | null] {
    const [position, setPosition] = useState({ page: 0, key: resetKey });
    const lastPage = Math.max(0, Math.ceil(items.length / pageSize) - 1);
    const page = position.key === resetKey ? Math.min(position.page, lastPage) : 0;
    if (position.key !== resetKey || position.page !== page) {
        setPosition({ page, key: resetKey });
    }
    const start = page * pageSize;
    const end = Math.min(start + pageSize, items.length);
    const navigate = (page: number) => setPosition({ page, key: resetKey });

    return [items.slice(start, end), lastPage > 0 ? <nav className="list-pagination" aria-label="Paginação da lista">
        <Button className="pagination-arrow" aria-label="Página anterior" disabled={page === 0} onClick={() => navigate(page - 1)}>‹</Button>
        <span aria-live="polite" aria-label={`Página ${page + 1} de ${lastPage + 1}`}>{page + 1} / {lastPage + 1}</span>
        <Button className="pagination-arrow" aria-label="Próxima página" disabled={page === lastPage} onClick={() => navigate(page + 1)}>›</Button>
    </nav> : null];
}
