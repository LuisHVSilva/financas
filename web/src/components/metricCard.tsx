import type { ReactElement, ReactNode } from 'react';
export interface MetricCardProps {
    label: string;
    value: ReactNode;
    detail?: string;
}
export function MetricCard({ label, value, detail }: MetricCardProps): ReactElement {
    return <div className="metric">
        <small>
            {label}
        </small>
        <strong>
            {value}
        </strong>
        {detail && <small>
            {detail}
        </small>}
    </div>;
}
