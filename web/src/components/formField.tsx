import type { ChangeEvent, ReactElement } from 'react';
import type { FinancialData, FinancialRecord } from '../../../shared/types';
import type { FieldSpec, FormValues } from '../config/formConfig';
import { Field } from './field';
import { cardLabel } from '../services/cardLabel';
interface FormFieldProps {
    spec: FieldSpec;
    value: FormValues[string];
    data: FinancialData;
    recordId?: FormValues[string];
    onChange: (key: string, value: FormValues[string]) => void;
}
class FormFieldOptions {
    public static get(spec: FieldSpec, data: FinancialData, recordId?: FormValues[string]): Record<string, string> {
        if (spec.type !== 'ref' || !spec.kind) {
            return spec.options ?? {};
        }
        if (spec.kind === 'cards') {
            return Object.fromEntries(data.cards.filter(card => card.id !== recordId).map(card => [card.id, cardLabel(card)]));
        }
        const records: FinancialRecord[] = data[spec.kind];
        return Object.fromEntries(records.filter((record: FinancialRecord): boolean => record.id !== recordId).map((record: FinancialRecord): [
            string,
            string
        ] => [record.id, record.name]));
    }
}
export function FormField({ spec, value, data, recordId, onChange }: FormFieldProps): ReactElement {
    if (spec.type === 'bool') {
        return <Field label={spec.label}>
            <input type="checkbox" checked={Boolean(value)} onChange={(event: ChangeEvent<HTMLInputElement>): void => onChange(spec.key, event.target.checked)}/>
        </Field>;
    }
    if (spec.type === 'select' || spec.type === 'ref') {
        const options: Record<string, string> = FormFieldOptions.get(spec, data, recordId);
        return (<Field label={spec.label}>
                <select value={String(value ?? '')} onChange={(event: ChangeEvent<HTMLSelectElement>): void => onChange(spec.key, event.target.value)}>
                    <option value="">Selecione</option>
                    {value && !Object.prototype.hasOwnProperty.call(options, String(value)) && <option value={String(value)}>{String(value)}</option>}
                    {Object.entries(options).map(([key, label]: [
            string,
            string
        ]): ReactElement => <option key={key} value={key}>
                    {label}
                </option>)}
                </select>
            </Field>);
    }
    const numeric: boolean = spec.type === 'money' || spec.type === 'number';
    const displayValue: string | number = spec.type === 'money' && value !== undefined ? Number(value) / 100 : String(value ?? '');
    return (<Field label={spec.label}>
            <input type={numeric ? 'number' : spec.type} step={numeric ? 'any' : undefined} value={displayValue} onChange={(event: ChangeEvent<HTMLInputElement>): void => {
            const raw: string = event.target.value;
            let next: FormValues[string] = raw;
            if (numeric) {
                next = raw === '' ? undefined : (spec.type === 'money' ? Math.round(Number(raw) * 100) : Number(raw));
            }
            onChange(spec.key, next);
        }}/>
        </Field>);
}
