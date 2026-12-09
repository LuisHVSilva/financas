import type { Transaction, Card, FinancialData, Occurrence } from '../types.js';
import { CivilCalendar } from './civilCalendar.js';
export class OccurrenceEngine {
    public static occurrences(data: FinancialData, start: string, horizon: number = 12): Occurrence[] {
        const end: string = CivilCalendar.addMonth(start, horizon), out: Occurrence[] = [];
        const cards: Map<string, Card> = new Map(data.cards.map((x: Card) => [x.id, x]));
        const push: (x: Occurrence) => void = (x: Occurrence) => {
            if (CivilCalendar.month(x.date) >= start && CivilCalendar.month(x.date) < end) {
                out.push(x);
            }
        };
        for (const t of data.transactions) {
            if (t.method === 'credit' && t.kind === 'expense') {
                const c: Card | undefined = cards.get(t.cardId || '');
                if (!c) {
                    continue;
                }
                const first: string = t.firstMonth || CivilCalendar.invoiceMonth(t.date, c), n: number = t.parts || 1;
                const base: number = Math.floor(t.amount / n), rem: number = t.amount % n;
                for (let i: number = 0; i < n; i++) {
                    const m: string = CivilCalendar.addMonth(first, i);
                    push({
                        ...t, sourceId: t.id, id: `${t.id}:${i + 1}`, date: CivilCalendar.dayIn(m, c.dueDay), amount: base + (i < rem ? 1 : 0), part: i + 1, status: 'planned'
                    });
                }
            }
            else {
                push(t);
            }
        }
        const linked: Set<string> = new Set(data.transactions.filter((t: Transaction) => t.recurrenceId).map((t: Transaction) => `${t.recurrenceId}:${t.occurrenceDate || t.date}`));
        for (const r of data.recurrences) {
            if (!r.active) {
                continue;
            }
            const step: number = Number(r.interval) || 1;
            for (let i: number = -2; i < horizon + 2; i++) {
                const m: string = CivilCalendar.addMonth(start, i), diff: number = (Number(m.slice(0, 4)) - Number(r.start.slice(0, 4))) * 12 + Number(m.slice(5)) - Number(r.start.slice(5, 7));
                if (diff < 0 || diff % step) {
                    continue;
                }
                const date: string = CivilCalendar.dayIn(m, Number(r.start.slice(8)));
                if (date < r.start || (r.end && date > r.end) || linked.has(`${r.id}:${date}`)) {
                    continue;
                }
                const c: Card | undefined = cards.get(r.cardId || '');
                const due: string = r.method === 'credit' && c ? CivilCalendar.dayIn(CivilCalendar.invoiceMonth(date, c), c.dueDay) : date;
                push({
                    ...r, id: `${r.id}:${date}`, sourceId: r.id, recurrenceId: r.id, occurrenceDate: date, date: due, kind: r.kind, status: 'planned', parts: 1, recurring: true
                });
            }
        }
        return out.sort((a: Occurrence, b: Occurrence) => a.date.localeCompare(b.date));
    }
}
