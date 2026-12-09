import type { Card } from '../types.js';
export class CivilCalendar {
    public static month(d: string): string {
        return d.slice(0, 7);
    }
    public static addMonth(m: string, n: number): string {
        const [y, k] = m.split('-').map(Number);
        const t: Date = new Date(Date.UTC(y, k - 1 + n, 1));
        return t.toISOString().slice(0, 7);
    }
    public static today(): string {
        return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
    }
    public static dayIn(m: string, d: number): string {
        const [y, k] = m.split('-').map(Number);
        return `${m}-${String(Math.min(d, new Date(Date.UTC(y, k, 0)).getUTCDate())).padStart(2, '0')}`;
    }
    public static invoiceMonth(date: string, card: Pick<Card, 'closeDay' | 'dueDay'>): string {
        let m: string = CivilCalendar.month(date);
        if (Number(date.slice(8, 10)) >= card.closeDay) {
            m = CivilCalendar.addMonth(m, 1);
        }
        if (card.dueDay <= card.closeDay) {
            m = CivilCalendar.addMonth(m, 1);
        }
        return m;
    }
}
