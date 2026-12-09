import type { ReactElement, ReactNode } from 'react';
export interface SectionProps {
    children: ReactNode;
    title: ReactNode;
    action?: ReactNode;
}
export function Section({ children, title, action }: SectionProps): ReactElement {
    return <section>
        <header>
            <h2>
                {title}
            </h2>
            {action}
        </header>
        {children}
    </section>;
}
