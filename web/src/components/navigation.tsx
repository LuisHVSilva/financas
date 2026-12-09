import { useState, type ReactElement } from 'react';
import { signOut } from 'firebase/auth';
import { menus, type PageId } from '../config/menu';
import { FirebaseService } from '../services/firebaseService';
import { Button } from './button';
import { ThemeToggle } from './themeToggle';
interface NavigationProps {
    page: PageId;
    theme: string;
    setTheme: (theme: string) => void;
    onChange: (page: PageId) => void;
}
const groups: { label: string; pages: PageId[] }[] = [
    { label: 'Movimentações', pages: ['transactions', 'recurrences', 'calendar'] },
    { label: 'Contas e cartões', pages: ['accounts', 'cards', 'installments'] },
    { label: 'Planejamento', pages: ['categories', 'budgets', 'goals', 'simulator', 'projection'] },
    { label: 'Patrimônio e análises', pages: ['investments', 'wealth', 'insights', 'reports'] }
];

export function Navigation({ page, onChange, theme, setTheme }: NavigationProps): ReactElement {
    const [menuOpen, setMenuOpen] = useState(false);
    const [openGroup, setOpenGroup] = useState<string | null>(() => groups.find(group => group.pages.includes(page))?.label ?? null);
    const renderPage = (id: PageId): ReactElement => {
        const label = menus.find(item => item[0] === id)?.[1];
        return <Button key={id} className={`nav-link${page === id ? ' selected' : ''}`} aria-current={page === id ? 'page' : undefined} onClick={(): void => { onChange(id); setMenuOpen(false); }}>{label}</Button>;
    };
    return <aside>
        <div className="sidebar-heading">
            <div className="brand">saldo<span>.</span></div>
            <Button className="quiet mobile-menu-button" aria-expanded={menuOpen} aria-controls="sidebar-navigation" onClick={(): void => setMenuOpen(!menuOpen)}>{menuOpen ? 'Fechar' : 'Menu'}</Button>
        </div>
        {/*<small>FINANÇAS COMPARTILHADAS</small>*/}
        <div id="sidebar-navigation" className={`sidebar-navigation${menuOpen ? ' is-open' : ''}`}>
        <nav aria-label="Navegação principal">
            {renderPage('dashboard')}
            {groups.map(group => <div className="nav-group" key={group.label}>
                <Button className="nav-group-toggle" aria-expanded={openGroup === group.label} onClick={(): void => setOpenGroup(openGroup === group.label ? null : group.label)}>
                    <span>{group.label}</span><span aria-hidden="true">{openGroup === group.label ? '−' : '+'}</span>
                </Button>
                {openGroup === group.label && <div className="nav-group-items">{group.pages.map(renderPage)}</div>}
            </div>)}
            {renderPage('settings')}
        </nav>
        <div className="sidebar-actions">
        <Button className="quiet" onClick={(): void => {
        if (FirebaseService.auth) {
            void signOut(FirebaseService.auth);
        }
    }}>Sair</Button>
        <ThemeToggle theme={theme} setTheme={setTheme}/>
        </div>
        </div>
    </aside>;
}
