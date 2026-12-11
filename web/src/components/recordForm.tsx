import { useState, type ReactElement, type FormEvent } from 'react';
import type { FinancialData, RecordKind } from '../../../shared/types';
import { specs, defaults, type FieldSpec, type FormValues } from '../config/formConfig';
import { labels } from '../config/menu';
import { FormatService } from '../services/formatService';
import { Button } from './button';
import { FormField } from './formField';
import { CardVisual } from './cardVisual';
export interface FormProps {
    kind: RecordKind;
    record?: FormValues;
    data: FinancialData;
    close: () => void;
    save: (kind: RecordKind, values: FormValues, record?: FormValues | null) => Promise<void>;
}
class FieldVisibility {
    public static isVisible(kind: RecordKind, spec: FieldSpec, values: FormValues): boolean {
        if (kind === 'budgets' && spec.key === 'categoryId' && values.categoryId === '') {
            return false;
        }
        if (kind === 'transactions') {
            if (spec.key === 'toAccountId') {
                return values.kind === 'transfer';
            }
            if (spec.key === 'investmentId') {
                return values.kind === 'contribution';
            }
            if (spec.key === 'invoiceMonth') {
                return values.kind === 'invoicePayment';
            }
            if (['parts', 'firstMonth'].includes(spec.key)) {
                return values.method === 'credit' && values.kind === 'expense';
            }
            if (spec.key === 'cardId') {
                return values.method === 'credit' || values.kind === 'invoicePayment';
            }
        }
        if (kind === 'recurrences' && spec.key === 'cardId') {
            return values.method === 'credit';
        }
        return true;
    }
}
export function Form({ kind, record, data, close, save }: FormProps): ReactElement {
    const [values, setValues] = useState<FormValues>({ ...defaults[kind], ...record });
    const [busy, setBusy] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const fields: FieldSpec[] = specs[kind].filter((spec: FieldSpec): boolean => FieldVisibility.isVisible(kind, spec, values));
    const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            await save(kind, values, record?.id ? record : null);
            close();
        }
        catch (error: unknown) {
            setError(FormatService.error(error));
        }
        finally {
            setBusy(false);
        }
    };
    return (<div className="overlay">
            <form className="modal" onSubmit={submit}>
                <header>
                    <h2>{record?.id ? 'Editar' : 'Novo cadastro'} · {labels[kind]}</h2>
                    <Button className="quiet" onClick={close}>Fechar</Button>
                </header>
                {kind === 'cards' && <div className="card-preview"><CardVisual name={String(values.name || '')} holder={String(values.holder || '')} network={String(values.network || '')}/></div>}
                <div className="formgrid">
                    {fields.map((spec: FieldSpec): ReactElement => (<FormField key={spec.key} spec={spec} value={values[spec.key]} data={data} recordId={record?.id} onChange={(key: string, value: FormValues[string]): void => {
                setValues((previous: FormValues): FormValues => ({ ...previous, [key]: value }));
            }}/>))}
                </div>
                {error && <p className="error">
                            {error}
                        </p>}
                <Button type="submit" disabled={busy}>
                            {busy ? 'Salvando…' : 'Salvar'}
                        </Button>
            </form>
        </div>);
}
