import test from 'node:test';
import assert from 'node:assert/strict';
import { expenseSettlement, matchesCategory, spendingComparison, spendingGroups } from '../testBuild/shared/engines/spendingAnalysis.js';

test('compares the same number of calendar days and clips a shorter prior month', () => {
    const result = spendingComparison(
        [{ date: '2025-03-29', amount: 120 }, { date: '2025-03-31', amount: 500 }],
        [{ date: '2025-02-28', amount: 90 }], '2025-03', '2025-03-30'
    );
    assert.equal(result.previousThrough, '2025-02-28');
    assert.deepEqual(spendingGroups(result.current, result.previous, () => 'food'), [
        { id: 'food', current: 120, previous: 90, difference: 30 }
    ]);
});

test('retains groups with spending only in the previous month', () => {
    assert.deepEqual(spendingGroups([], [{ categoryId: 'food', amount: 90 }], item => item.categoryId), [
        { id: 'food', current: 0, previous: 90, difference: -90 }
    ]);
    assert.equal(matchesCategory({}, 'uncategorized'), true);
    assert.equal(matchesCategory({ categoryId: 'food' }, 'uncategorized'), false);
});

test('recognizes a card expense as settled only when payments cover the whole invoice', () => {
    const charge = { kind: 'expense', date: '2025-04-15', method: 'credit', cardId: 'card', amount: 600, status: 'planned' };
    const otherCharge = { ...charge, amount: 400 };
    const payment = { kind: 'invoicePayment', invoiceMonth: '2025-04', cardId: 'card', status: 'paid', amount: 600 };
    const rows = [charge, otherCharge];
    assert.equal(expenseSettlement(rows, [payment])(charge), false);
    assert.equal(expenseSettlement(rows, [payment, { ...payment, amount: 400, status: 'planned' }])(charge), false);
    assert.equal(expenseSettlement(rows, [payment, { ...payment, amount: 400 }])(charge), true);
    assert.equal(expenseSettlement(rows, [])({ ...charge, method: 'pix', status: 'paid' }), true);
});
