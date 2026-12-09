import type { FinancialData, Goal, GoalProjection, Investment, MonthlyTotal, Occurrence, Overview, TransactionKind } from '../types.js';
import { InvestmentEngine } from './investmentEngine.js';
import { CivilCalendar } from './civilCalendar.js';
import { OccurrenceEngine } from './occurrenceEngine.js';

export class BudgetEngine {
    public static overview(data: FinancialData, start: string, horizon: number = 12, cdi: number = 10, margin: number = 10): Overview {
        const rows: Occurrence[] = OccurrenceEngine.occurrences(data, start, horizon);
        const goals: (Goal & GoalProjection)[] = data.goals.map((goal: Goal): Goal & GoalProjection => ({
            ...goal,
            ...InvestmentEngine.goalProjection(goal, data.investments.find((investment: Investment): boolean => investment.id === goal.investmentId), cdi, start)
        }));
        const totals: MonthlyTotal[] = [];
        for (let index: number = 0; index < horizon; index++) {
            const month: string = CivilCalendar.addMonth(start, index);
            const items: Occurrence[] = rows.filter((item: Occurrence): boolean => CivilCalendar.month(item.date) === month);
            const income: number = this.sum(items, 'income');
            const expense: number = this.sum(items, 'expense');
            const planned: number = goals.reduce((sum: number, goal: Goal & GoalProjection): number => sum + (index < goal.months ? goal.required : 0), 0);
            const applied: number = this.sum(items, 'contribution');
            const reserve: number = Math.round(income * margin / 100);
            const installments: number = items.filter((item: Occurrence): boolean => item.kind === 'expense' && item.parts > 1).reduce((sum: number, item: Occurrence): number => sum + item.amount, 0);
            totals.push({ month, income, expense, planned, applied, reserve, available: income - expense - Math.max(planned, applied) - reserve, installments });
        }
        return { rows, goals, totals };
    }

    private static sum(items: Occurrence[], kind: TransactionKind): number {
        return items.filter((item: Occurrence): boolean => item.kind === kind).reduce((total: number, item: Occurrence): number => total + item.amount, 0);
    }
}
