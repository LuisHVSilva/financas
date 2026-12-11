import type { ReactElement } from 'react';
import type { InstallmentFilter as PaymentFilter } from '../../../shared/engines/spendingAnalysis';
import { Field } from './field';

export function InstallmentFilter({ value, onChange }: {
    value: PaymentFilter;
    onChange: (value: PaymentFilter) => void;
}): ReactElement {
    return <Field label="Tipo de compra">
        <select value={value} onChange={event => onChange(event.target.value as PaymentFilter)}>
            <option value="all">Todas</option>
            <option value="installments">Parceladas</option>
            <option value="single">Não parceladas</option>
        </select>
    </Field>;
}
