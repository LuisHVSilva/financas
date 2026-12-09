import type { ButtonHTMLAttributes, ReactElement } from 'react';
export function Button({ children, type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement>): ReactElement {
    return <button type={type} {...props}>
        {children}
    </button>;
}
