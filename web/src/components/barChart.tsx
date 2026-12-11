import type { ReactElement } from 'react';
import { FormatService } from '../services/formatService';
export interface ChartKey {
    key: string;
    label: string;
    color?: 'income' | 'expense' | 'principal';
}
export interface ChartRow {
    month: string;
}
export interface ChartProps {
    rows: ChartRow[];
    keys: ChartKey[];
}
class ChartScale {
    public static value(row: ChartRow, key: string): number {
        const values: Record<string, unknown> = row as unknown as Record<string, unknown>;
        return Number(values[key] ?? 0);
    }
    public static maximum(rows: ChartRow[], keys: ChartKey[]): number {
        return Math.max(1, ...rows.flatMap((row: ChartRow): number[] => {
            return keys.map((key: ChartKey): number => Math.abs(this.value(row, key.key)));
        }));
    }
}
export function Chart({ rows, keys }: ChartProps): ReactElement {
    const maximum: number = ChartScale.maximum(rows, keys);
    return (<div className="chart" role="img" aria-label="Gráfico de evolução">
            {rows.map((row: ChartRow, index: number): ReactElement => (<div className="barcol" key={index}>
                    <div className="bars">
                        {keys.map((key: ChartKey): ReactElement => {
                const value: number = ChartScale.value(row, key.key);
                const height: number = Math.abs(value) / maximum * 100;
                const label = `${row.month.slice(5)}/${row.month.slice(0, 4)} · ${key.label}: ${FormatService.money(value)}`;
                return (<svg key={key.key} className={'bar ' + (key.color ?? 'income')} viewBox="0 0 10 100" preserveAspectRatio="none" role="img" aria-label={label}>
                                    <title>{label}</title>
                                    <rect x={0} y={100 - height} width={10} height={height}/>
                                </svg>);
            })}
                    </div>
                    <small>{row.month.slice(5)}/{row.month.slice(2, 4)}</small>
                </div>))}
        </div>);
}
