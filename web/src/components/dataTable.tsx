import type { ReactElement, ReactNode } from 'react';
export interface TableProps {
    heads: string[];
    rows: ReactNode[][];
}
export function Table({ heads, rows }: TableProps): ReactElement {
    return <div className="tablewrap">
        <table>
            <thead>
                <tr>
                    {heads.map((heading: string, index: number): ReactElement => <th key={index}>
                        {heading}
                    </th>)}
                </tr>
            </thead>
            <tbody>
                {rows.length ? rows.map((row: ReactNode[], index: number): ReactElement => <tr key={index}>
                    {row.map((cell: ReactNode, cellIndex: number): ReactElement => <td key={cellIndex}>
                        {cell}
                    </td>)}
                </tr>) : <tr>
                    <td colSpan={heads.length}>Nenhum registro.</td>
                </tr>}
            </tbody>
        </table>
    </div>;
}
