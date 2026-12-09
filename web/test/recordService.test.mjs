import test from 'node:test';
import assert from 'node:assert/strict';
import { RecordCatalog } from '../testBuild/shared/finance.js';
import { RecordService } from '../testBuild/web/src/services/recordService.js';

class MemoryRepository {
    data = RecordCatalog.empty();
    async mutate(operation) {
        const mutation = operation(this.data);
        const records = this.data[mutation.kind];
        const index = records.findIndex(record => record.id === mutation.id);
        if (mutation.values === null) {
            records.splice(index, 1);
        } else {
            const record = { ...mutation.values, id: mutation.id, revision: mutation.revision };
            if (index < 0) {
                records.push(record);
            } else {
                records[index] = record;
            }
        }
        return mutation.id;
    }
}

test('preserva titular e bandeira na criação e edição', async () => {
    const repo = new MemoryRepository();
    const service = new RecordService(repo);
    const values = { name: 'C6', holder: 'Luis', network: 'Mastercard', limit: 10000, closeDay: 5, dueDay: 10 };
    const id = await service.save('cards', values);
    await service.save('cards', { ...values, holder: 'Julia', network: 'Visa' }, id, 1);
    assert.equal(repo.data.cards[0].holder, 'Julia');
    assert.equal(repo.data.cards[0].network, 'Visa');
    assert.equal(repo.data.cards[0].revision, 2);
});

test('rejeita edição com revisão antiga', async () => {
    const repo = new MemoryRepository();
    const service = new RecordService(repo);
    const id = await service.save('accounts', { name: 'Conta', balance: 100 });
    await service.save('accounts', { name: 'Conta', balance: 200 }, id, 1);
    await assert.rejects(service.save('accounts', { name: 'Conta', balance: 300 }, id, 1), /Dados alterados/);
    assert.equal(repo.data.accounts[0].balance, 200);
});

test('preserva referências e impede excluir cartão em uso', async () => {
    const repo = new MemoryRepository();
    const service = new RecordService(repo);
    const id = await service.save('cards', { name: 'C6', limit: 10000, closeDay: 5, dueDay: 10 });
    await service.save('transactions', { name: 'Compra', kind: 'expense', method: 'credit', status: 'paid', amount: 1000, date: '2026-12-01', cardId: id, parts: 2 });
    assert.equal(repo.data.transactions[0].firstMonth, '2026-12');
    await assert.rejects(service.delete('cards', id, 1), /vinculado/);
});

test('rejeita valores fracionários em centavos', async () => {
    const service = new RecordService(new MemoryRepository());
    await assert.rejects(service.save('accounts', { name: 'Conta', balance: 1.5 }));
});
