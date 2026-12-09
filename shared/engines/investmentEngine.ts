import type { Investment, Goal, GoalPoint, GoalProjection } from '../types.js';
import { CivilCalendar } from './civilCalendar.js';
export class InvestmentEngine {
    public static grossRate(inv: Pick<Investment, 'index' | 'rate'>, cdi: number): number {
        if (inv.index === 'CDI') {
            return (Math.pow(1 + ((Math.pow(1 + cdi / 100, 1 / 252) - 1) * (inv.rate / 100)), 252) - 1);
        }
        return inv.rate / 100;
    }
    public static taxRate(days: number): 0.225 | 0.2 | 0.175 | 0.15 {
        return days <= 180 ? .225 : days <= 360 ? .20 : days <= 720 ? .175 : .15;
    }
    private static netGrowth(principal: number, rate: number, months: number, taxable: boolean): number {
        const gain: number = principal * (Math.pow(1 + rate, months / 12) - 1);
        const days: number = months * 365.25 / 12;
        return principal + gain * (1 - (taxable ? InvestmentEngine.taxRate(days) : 0));
    }
    public static goalProjection(g: Pick<Goal, 'target' | 'deadline'>, inv: (Pick<Investment, 'balance' | 'index' | 'rate'> & Partial<Pick<Investment, 'taxable'>>) | undefined, cdi: number, from: string = CivilCalendar.month(CivilCalendar.today())): GoalProjection {
        const n: number = Math.max(0, Math.min(600, (Number(g.deadline.slice(0, 4)) - Number(from.slice(0, 4))) * 12 + Number(g.deadline.slice(5, 7)) - Number(from.slice(5, 7))));
        const capital: number = inv?.balance || 0, rate: number = inv ? InvestmentEngine.grossRate(inv, cdi) : 0, taxable: boolean = !!inv?.taxable;
        let factor: number = 0;
        for (let i: number = 0; i < n; i++) {
            factor += InvestmentEngine.netGrowth(1, rate, i, taxable);
        }
        const initial: number = InvestmentEngine.netGrowth(capital, rate, n, taxable);
        const required: number = Math.max(0, Math.ceil(factor ? (g.target - initial) / factor : g.target - capital));
        const series: GoalPoint[] = [];
        for (let j: number = 0; j <= n; j++) {
            let value: number = InvestmentEngine.netGrowth(capital, rate, j, taxable);
            for (let i: number = 0; i < j; i++) {
                value += InvestmentEngine.netGrowth(required, rate, i, taxable);
            }
            series.push({ month: CivilCalendar.addMonth(from, j), value: Math.round(value), principal: capital + required * j });
        }
        return {
            required, capital, months: n, rate, series, overdue: n === 0 && capital < g.target
        };
    }
}
