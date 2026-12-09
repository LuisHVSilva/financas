import type { RecordKind, TransactionKind, PaymentMethod } from '../../../shared/types';
export const labels: Record<RecordKind, string> = {
    accounts: 'Contas', cards: 'Cartões', categories: 'Categorias', transactions: 'Lançamentos', recurrences: 'Recorrências', budgets: 'Orçamentos', investments: 'Investimentos', goals: 'Metas'
};
export const kinds: Record<TransactionKind, string> = {
    income: 'Receita', expense: 'Despesa', contribution: 'Aporte', invoicePayment: 'Pagamento de fatura', transfer: 'Transferência'
};
export const methods: Record<PaymentMethod, string> = {
    pix: 'Pix', debit: 'Débito', cash: 'Dinheiro', credit: 'Crédito'
};
export const menus = [['dashboard', 'Visão geral'], ['transactions', 'Lançamentos'], ['accounts', 'Contas'], ['cards', 'Cartões e faturas'], ['installments', 'Parcelamentos'], ['recurrences', 'Recorrências'], ['categories', 'Categorias'], ['budgets', 'Orçamentos'], ['calendar', 'Calendário'], ['investments', 'Investimentos'], ['goals', 'Metas financeiras'], ['simulator', 'Otimizador de compras'], ['projection', 'Projeções futuras'], ['wealth', 'Patrimônio'], ['insights', 'Insights'], ['reports', 'Relatórios'], ['settings', 'Configurações']] as const;
export type PageId = typeof menus[number][0];
