import type { ReactElement } from 'react';
import { CivilCalendar } from '../../../shared/finance';
import { FormatService } from '../services/formatService';
import { cardLabel } from '../services/cardLabel';
import { FinancialService } from '../services/financialService';
import { Button } from '../components/button';
import { Field } from '../components/field';
import { Section } from '../components/section';
import { Table } from '../components/dataTable';
import type { PageContext } from './pageContext';
export function SimulatorPage(context: PageContext): ReactElement {
    const { data, cdi, margin, metric, sim, setSimulation, result, setResult, loading, setLoading, setError, rate } = context;
    return <Section title={<>Melhor prazo de compra</>}>
        <p>Compara custo total e menor prazo que respeita o orçamento de todos os meses, incluindo metas e margem.</p>
        <div className="formgrid">
            {([['amount', 'Valor total (R$)'], ['maxParts', 'Máximo de parcelas'], ['discount', 'Desconto à vista (%)'], ['interest', 'Acréscimo total parcelado (%)']] as const).map(([k, n]) => <Field key={k} label={n}>
                <input type="number" min="0" value={k === 'amount' ? sim[k] / 100 : sim[k]} onChange={e => {
        setSimulation({ ...sim, [k]: k === 'amount' ? Math.round(Number(e.target.value) * 100) : Number(e.target.value) });
        setResult(null);
    }}/>
            </Field>)}
            <Field label="Data da compra">
                <input type="date" value={sim.purchaseDate} onChange={e => {
        setSimulation({ ...sim, purchaseDate: e.target.value });
        setResult(null);
    }}/>
            </Field>
            <Field label="Cartão">
                <select value={sim.cardId} onChange={e => {
        setSimulation({ ...sim, cardId: e.target.value });
        setResult(null);
    }}>
                    <option value="">Sem cartão selecionado</option>
                    {data.cards.map(c => <option key={c.id} value={c.id}>
                        {cardLabel(c)}
                    </option>)}
                </select>
            </Field>
        </div>
        <Button disabled={loading} onClick={async () => {
        setLoading(true);
        try {
            setResult(await FinancialService.optimize({
                ...sim, start: CivilCalendar.month(sim.purchaseDate), cdi: rate, margin
            }));
        }
        catch (e: unknown) {
            setError(FormatService.error(e));
        }
        finally {
            setLoading(false);
        }
    }}>Analisar alternativas</Button>
        {result && <>
            <div className="metrics">
                {metric('Prazo recomendado', result.best ? `${result.best.n}x de ${FormatService.money(result.best.part)}` : 'Nenhuma opção viável')}
                {metric('Primeiro vencimento', result.first)}
                {metric('Menor folga no período', result.best ? FormatService.money(result.best.minimum) : '—')}
            </div>
            <Table heads={['Parcelas', 'Valor mensal máx.', 'Total', 'Menor folga', 'Resultado']} rows={result.options.map(o => [o.n, FormatService.money(o.part), FormatService.money(o.total), FormatService.money(o.minimum), o.ok ? 'Compatível' : 'Incompatível'])}/>
        </>}
        <p className="muted">Baseado nos dados registrados, não inclui gastos variáveis ainda não previstos nem saldo de caixa diário; cadastre previsões recorrentes e despesas futuras.</p>
    </Section>;
}
