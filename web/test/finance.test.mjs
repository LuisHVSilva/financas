import test from 'node:test';import assert from 'node:assert/strict';import { CivilCalendar, RecordCatalog, OccurrenceEngine, InvestmentEngine, BudgetEngine, InstallmentOptimizer } from '../testBuild/shared/finance.js';
test('fechamento e vencimento',()=>{assert.equal(CivilCalendar.invoiceMonth('2026-12-24',{closeDay:25,dueDay:10}),'2027-01');assert.equal(CivilCalendar.invoiceMonth('2026-12-25',{closeDay:25,dueDay:10}),'2027-02')});
test('parcelas em centavos',()=>{const d=RecordCatalog.empty();d.cards=[{id:'a',closeDay:5,dueDay:10}];d.transactions=[{id:'b',method:'credit',kind:'expense',cardId:'a',date:'2026-12-01',amount:1000,parts:3}];assert.deepEqual(OccurrenceEngine.occurrences(d,'2026-12',3).map(x=>x.amount),[334,333,333])});
test('fatura não duplica despesa',()=>{const d=RecordCatalog.empty();d.cards=[{id:'a',closeDay:5,dueDay:10}];d.transactions=[{id:'b',method:'credit',kind:'expense',cardId:'a',date:'2026-12-01',amount:1000,parts:1},{id:'p',kind:'invoicePayment',method:'pix',date:'2026-12-10',amount:1000}];assert.equal(BudgetEngine.overview(d,'2026-12',1,10,0).totals[0].expense,1000)});
test('recorrência não duplica ocorrência',()=>{const d=RecordCatalog.empty();d.recurrences=[{id:'r',start:'2026-12-01',interval:1,active:true,kind:'income',amount:100000,method:'pix'}];d.transactions=[{id:'x',recurrenceId:'r',occurrenceDate:'2026-12-01',date:'2026-12-01',kind:'income',amount:100000}];assert.equal(BudgetEngine.overview(d,'2026-12',2,10,0).totals[0].income,100000)});
test('meta com e sem juros',()=>{const g={target:10000000,deadline:'2031-12-01'};const inv={balance:1000000,index:'FIXED',rate:0};assert.equal(InvestmentEngine.goalProjection(g,inv,0,'2026-12').required,150000);inv.rate=10;const x=InvestmentEngine.goalProjection(g,inv,0,'2026-12');assert.ok(x.required<150000);assert.ok(x.series.at(-1).value>=g.target)});
test('menor prazo dentro do orçamento',()=>{const d=RecordCatalog.empty();d.recurrences=[{id:'r',start:'2026-12-01',interval:1,active:true,kind:'income',amount:80000,method:'pix'}];assert.equal(InstallmentOptimizer.optimize(d,{amount:300000,start:'2026-12',maxParts:12,margin:0}).best.n,4)});
test('recorrência em fatura seguinte',()=>{const d=RecordCatalog.empty();d.cards=[{id:'a',closeDay:25,dueDay:10}];d.recurrences=[{id:'r',start:'2026-11-10',interval:1,active:true,kind:'expense',method:'credit',cardId:'a',amount:500}];assert.equal(OccurrenceEngine.occurrences(d,'2026-12',1).length,1)});

test('otimizador respeita mês futuro com despesa alta', () => {
    const data = RecordCatalog.empty();
    data.recurrences = [{ id: 'salary', start: '2026-12-01', interval: 1, active: true, kind: 'income', amount: 100000, method: 'pix' }];
    data.transactions = [{ id: 'expense', date: '2027-01-10', kind: 'expense', amount: 70000, method: 'pix' }];
    const result = InstallmentOptimizer.optimize(data, { amount: 120000, maxParts: 12, start: '2026-12', margin: 0 });
    assert.equal(result.best.n, 4);
});

test('otimizador não recomenda compra sem renda disponível', () => {
    const result = InstallmentOptimizer.optimize(RecordCatalog.empty(), { amount: 100000, maxParts: 12, start: '2026-12', margin: 0 });
    assert.equal(result.best, null);
});
