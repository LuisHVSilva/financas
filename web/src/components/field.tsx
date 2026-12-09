import type { ReactElement, ReactNode } from 'react';
export interface FieldProps {
    children: ReactNode;
    label: string;
}
export function Field({ children, label }: FieldProps): ReactElement {
    return <label>
        {label}
        {children}
    </label>;
}
