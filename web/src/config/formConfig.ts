import type { RecordKind } from '../../../shared/types';
import { CivilCalendar } from '../../../shared/finance';
import { kinds, methods } from './menu';
export type FormValues = Record<string, string | number | boolean | undefined>;
export interface FieldSpec {
    key: string;
    label: string;
    type: string;
    kind?: RecordKind;
    options?: Record<string, string>;
}
class FieldFactory {
    public static f(key: string, label: string, type: string = 'text', extra: Partial<FieldSpec> = {}): FieldSpec {
        return {
            key, label, type, ...extra
        };
    }
    public static ref(key: string, label: string, kind: RecordKind): FieldSpec {
        return this.f(key, label, 'ref', { kind });
    }
}
export const specs: Record<RecordKind, FieldSpec[]> = {
    accounts: [FieldFactory.f('name', 'Nome'), FieldFactory.f('balance', 'Saldo inicial', 'money')], cards: [FieldFactory.f('name', 'Cart\u00e3o', 'select', { options: { 'C6': 'C6', 'Inter': 'Inter', 'Nubank': 'Nubank', 'BTG': 'BTG', 'TAP BTG': 'TAP BTG', 'Ita\u00fa': 'Ita\u00fa', 'Santander': 'Santander' } }), FieldFactory.f('holder', 'Titular', 'select', { options: { Luis: 'Luis', Julia: 'Julia' } }), FieldFactory.f('network', 'Bandeira', 'select', { options: { Visa: 'Visa', Mastercard: 'Mastercard', Elo: 'Elo', 'American Express': 'American Express', Hipercard: 'Hipercard', 'Diners Club': 'Diners Club', Outro: 'Outra' } }), FieldFactory.f('limit', 'Limite', 'money'), FieldFactory.f('closeDay', 'Dia do fechamento', 'number'), FieldFactory.f('dueDay', 'Dia do vencimento', 'number')], categories: [FieldFactory.f('name', 'Nome'), FieldFactory.ref('parent', 'Categoria principal', 'categories')], transactions: [FieldFactory.f('name', 'Descrição'), FieldFactory.f('kind', 'Tipo', 'select', { options: kinds }), FieldFactory.f('amount', 'Valor total', 'money'), FieldFactory.f('date', 'Data', 'date'), FieldFactory.f('method', 'Pagamento', 'select', { options: methods }), FieldFactory.f('status', 'Situação', 'select', { options: { paid: 'Pago / recebido', planned: 'Pendente' } }), FieldFactory.ref('accountId', 'Conta de origem', 'accounts'), FieldFactory.ref('toAccountId', 'Conta de destino', 'accounts'), FieldFactory.ref('cardId', 'Cartão', 'cards'), FieldFactory.ref('categoryId', 'Categoria', 'categories'), FieldFactory.ref('investmentId', 'Investimento', 'investments'), FieldFactory.f('parts', 'Parcelas', 'number'), FieldFactory.f('firstMonth', 'Primeira fatura (opcional)', 'month'), FieldFactory.f('invoiceMonth', 'Mês da fatura paga', 'month')], recurrences: [FieldFactory.f('name', 'Descrição'), FieldFactory.f('kind', 'Tipo', 'select', { options: { expense: 'Despesa', income: 'Receita' } }), FieldFactory.f('amount', 'Valor', 'money'), FieldFactory.f('start', 'Início', 'date'), FieldFactory.f('end', 'Fim (opcional)', 'date'), FieldFactory.f('method', 'Pagamento', 'select', { options: methods }), FieldFactory.ref('accountId', 'Conta', 'accounts'), FieldFactory.ref('cardId', 'Cartão', 'cards'), FieldFactory.ref('categoryId', 'Categoria', 'categories'), FieldFactory.f('interval', 'Intervalo em meses (1 = mensal)', 'number'), FieldFactory.f('active', 'Ativa', 'bool')], budgets: [FieldFactory.f('name', 'Nome'), FieldFactory.ref('categoryId', 'Categoria', 'categories'), FieldFactory.f('amount', 'Limite mensal', 'money')], investments: [FieldFactory.f('name', 'Nome'), FieldFactory.f('institution', 'Instituição'), FieldFactory.f('balance', 'Saldo atual conciliado (bruto)', 'money'), FieldFactory.f('index', 'Indexador', 'select', { options: { CDI: '% do CDI', FIXED: 'Taxa anual fixa', MANUAL: 'Taxa anual estimada' } }), FieldFactory.f('rate', 'Taxa (%)', 'number'), FieldFactory.f('taxable', 'Incide IR regressivo (renda fixa)', 'bool'), FieldFactory.f('maturity', 'Vencimento (opcional)', 'date')], goals: [FieldFactory.f('name', 'Objetivo'), FieldFactory.f('target', 'Valor alvo líquido', 'money'), FieldFactory.f('deadline', 'Prazo', 'date'), FieldFactory.ref('investmentId', 'Investimento vinculado', 'investments')]
};
export const defaults: Partial<Record<RecordKind, FormValues>> = {
    accounts: { balance: 0 }, cards: { limit: 0, closeDay: 5, dueDay: 10 }, transactions: {
        date: CivilCalendar.today(), kind: 'expense', method: 'pix', status: 'paid', parts: 1
    }, recurrences: {
        start: CivilCalendar.today(), kind: 'expense', method: 'pix', interval: 1, active: true
    }, investments: {
        balance: 0, index: 'CDI', rate: 101, taxable: true
    }, goals: { deadline: CivilCalendar.dayIn(CivilCalendar.addMonth(CivilCalendar.month(CivilCalendar.today()), 60), 1) }
};
