import { z } from 'zod';
export const name = z.string().trim().min(1).max(150), money = z.number().int().min(0).max(1e12), date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((x: string): boolean => {
    try {
        return new Date(x + 'T00:00:00Z').toISOString().slice(0, 10) === x;
    }
    catch {
        return false;
    }
}), mon = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/), ref = z.string().uuid().or(z.literal('')).optional(), method = z.enum(['pix', 'debit', 'cash', 'credit']), status = z.enum(['paid', 'planned']), kind = z.enum(['income', 'expense', 'contribution', 'invoicePayment', 'transfer']), day = z.number().int().min(1).max(31);
export const schemas = {
    accounts: z.object({ name, balance: money.or(z.number().int().min(-1e12).max(1e12)) }), cards: z.object({
        name, holder: z.string().trim().max(150).optional(), network: z.enum(['', 'Visa', 'Mastercard', 'Elo', 'American Express', 'Hipercard', 'Diners Club', 'Outro']).optional(), limit: money, closeDay: day, dueDay: day
    }), categories: z.object({ name, parent: ref }), transactions: z.object({
        name, amount: money.positive(), date, kind, method, status, accountId: ref, toAccountId: ref, cardId: ref, categoryId: ref, investmentId: ref, parts: z.number().int().min(1).max(120).default(1), firstMonth: mon.or(z.literal('')).optional(), invoiceMonth: mon.or(z.literal('')).optional(), recurrenceId: ref, occurrenceDate: date.or(z.literal('')).optional()
    }), recurrences: z.object({
        name, amount: money.positive(), start: date, end: date.or(z.literal('')).optional(), kind: z.enum(['income', 'expense']), method, accountId: ref, cardId: ref, categoryId: ref, interval: z.number().int().min(1).max(120), active: z.boolean()
    }), budgets: z.object({ name, categoryId: z.string().uuid().or(z.literal('')), amount: money }), investments: z.object({
        name, institution: z.string().max(150), balance: money, index: z.enum(['CDI', 'FIXED', 'MANUAL']), rate: z.number().min(0).max(1000), taxable: z.boolean(), maturity: date.or(z.literal('')).optional()
    }), goals: z.object({
        name, target: money.positive(), deadline: date, investmentId: ref
    })
};
export const optimizeSchema = z.object({
    amount: money.positive(), maxParts: z.number().int().min(1).max(120), start: mon, cdi: z.number().min(0).max(100), margin: z.number().min(0).max(100), cardId: ref, discount: z.number().min(0).max(100), interest: z.number().min(0).max(1000), purchaseDate: date
});
