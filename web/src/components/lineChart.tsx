import type { ReactElement } from 'react';
import type { MonthlyTotal } from '../../../shared/types';
import { FormatService } from '../services/formatService';

const series = [
    { key: 'income', label: 'Receitas', color: 'income' },
    { key: 'expense', label: 'Despesas', color: 'expense' },
    { key: 'available', label: 'Disponível após metas e margem', color: 'available' }
] as const;

export function LineChart({ rows }: { rows: MonthlyTotal[] }): ReactElement {
    if (!rows.length) return <p>Sem dados para projeção.</p>;
    const values = rows.flatMap(row => series.map(item => row[item.key]));
    const min = Math.min(0, ...values), max = Math.max(0, ...values), range = max - min || 1;
    const x = (index: number): number => 55 + index * 710 / Math.max(1, rows.length - 1);
    const y = (value: number): number => 20 + (max - value) / range * 190;
    return <div className="line-chart-wrap">
        <div className="line-chart-legend">{series.map(item => <span key={item.key}><i className={`line-key line-key--${item.color}`}/>{item.label}</span>)}</div>
        <div className="line-chart-scroll"><svg className="line-chart" viewBox="0 0 800 255" role="img" aria-label="Projeção mensal de receitas, despesas e valor disponível">
            {[max, (min + max) / 2, min].map((value, i) => <g key={i}><line x1="55" x2="765" y1={y(value)} y2={y(value)} className="line-grid"/><text x="50" y={y(value) + 4} textAnchor="end">{FormatService.money(value)}</text></g>)}
            {series.map(item => <polyline key={item.key} className={`line-series line-series--${item.color}`} points={rows.map((row, i) => `${x(i)},${y(row[item.key])}`).join(' ')}/>)}
            {rows.map((row, i) => <text key={row.month} x={x(i)} y="238" textAnchor="middle">{row.month.slice(5)}/{row.month.slice(2, 4)}</text>)}
        </svg></div>
        <details><summary>Ver valores por mês</summary><div className="tablewrap"><table><thead><tr><th>Mês</th>{series.map(item => <th key={item.key}>{item.label}</th>)}</tr></thead><tbody>{rows.map(row => <tr key={row.month}><td>{row.month}</td>{series.map(item => <td key={item.key}>{FormatService.money(row[item.key])}</td>)}</tr>)}</tbody></table></div></details>
    </div>;
}
