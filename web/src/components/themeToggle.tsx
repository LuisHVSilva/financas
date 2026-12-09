import type { ReactElement } from 'react';
import { Button } from './button';

interface ThemeToggleProps {
    theme: string;
    setTheme: (theme: string) => void;
}

export function ThemeToggle({ theme, setTheme }: ThemeToggleProps): ReactElement {
    const dark = theme === 'dark';
    return <Button className="quiet theme-toggle" aria-pressed={dark} onClick={(): void => setTheme(dark ? 'light' : 'dark')}>
        {dark ? 'Tema claro' : 'Tema escuro'}
    </Button>;
}
