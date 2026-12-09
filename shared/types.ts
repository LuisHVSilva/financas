/** Valores monetários são sempre representados em centavos inteiros. */
export type Cents = number;
export type CivilDate = string; // YYYY-MM-DD
export type YearMonth = string; // YYYY-MM
export type PaymentMethod = 'pix' | 'debit' | 'cash' | 'credit';
export type TransactionKind = 'income' | 'expense' | 'contribution' | 'invoicePayment' | 'transfer';
export type PaymentStatus = 'paid' | 'planned';
export type InvestmentIndex = 'CDI' | 'FIXED' | 'MANUAL';
export interface BaseRecord {
    id: string;
    name: string;
    revision: number;
}
export interface Account extends BaseRecord {
    balance: Cents;
}
export interface Card extends BaseRecord {
    holder?: string;
    network?: string;
    limit: Cents;
    closeDay: number;
    dueDay: number;
}
export interface Category extends BaseRecord {
    parent?: string;
}
export interface References {
    accountId?: string;
    toAccountId?: string;
    cardId?: string;
    categoryId?: string;
    investmentId?: string;
    recurrenceId?: string;
    parent?: string;
}
export interface Transaction extends BaseRecord, References {
    amount: Cents;
    date: CivilDate;
    kind: TransactionKind;
    method: PaymentMethod;
    status: PaymentStatus;
    parts: number;
    firstMonth?: YearMonth;
    invoiceMonth?: YearMonth;
    occurrenceDate?: CivilDate;
}
export interface Recurrence extends BaseRecord, References {
    amount: Cents;
    start: CivilDate;
    end?: CivilDate;
    kind: 'income' | 'expense';
    method: PaymentMethod;
    interval: number;
    active: boolean;
}
export interface Budget extends BaseRecord {
    categoryId: string;
    amount: Cents;
}
export interface Investment extends BaseRecord {
    institution: string;
    balance: Cents;
    index: InvestmentIndex;
    rate: number;
    taxable: boolean;
    maturity?: CivilDate;
}
export interface Goal extends BaseRecord {
    target: Cents;
    deadline: CivilDate;
    investmentId?: string;
}
export interface RecordByKind {
    accounts: Account;
    cards: Card;
    categories: Category;
    transactions: Transaction;
    recurrences: Recurrence;
    budgets: Budget;
    investments: Investment;
    goals: Goal;
}
export type RecordKind = keyof RecordByKind;
export type FinancialRecord = RecordByKind[RecordKind];
export type FinancialData = {
    [K in RecordKind]: RecordByKind[K][];
};
export interface Occurrence extends Transaction {
    sourceId?: string;
    part?: number;
    recurring?: boolean;
}
export interface Indicator {
    value: number | null;
    date: string | null;
    source: string;
}
export interface DataResponse {
    data: FinancialData;
    cdi: Indicator;
}
export interface OptimizeParams {
    amount: Cents;
    maxParts?: number;
    start?: YearMonth;
    cdi?: number;
    margin?: number;
    cardId?: string;
    discount?: number;
    interest?: number;
    purchaseDate?: CivilDate;
}
export interface PurchaseOption {
    n: number;
    total: Cents;
    part: Cents;
    minimum: Cents;
    ok: boolean;
}
export interface OptimizeResult {
    options: PurchaseOption[];
    best: PurchaseOption | null;
    first: YearMonth;
    committed: Cents;
}
export interface MonthlyTotal {
    month: YearMonth;
    income: Cents;
    expense: Cents;
    planned: Cents;
    applied: Cents;
    reserve: Cents;
    available: Cents;
    installments: Cents;
}
export interface GoalPoint {
    month: YearMonth;
    value: Cents;
    principal: Cents;
}
export interface GoalProjection {
    required: Cents;
    capital: Cents;
    months: number;
    rate: number;
    series: GoalPoint[];
    overdue: boolean;
}
export interface Overview {
    rows: Occurrence[];
    goals: (Goal & GoalProjection)[];
    totals: MonthlyTotal[];
}
