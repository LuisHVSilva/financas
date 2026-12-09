import { InstallmentOptimizer } from '../../../shared/finance';
import type { OptimizeParams, OptimizeResult, RecordKind, FinancialData } from '../../../shared/types';
import { RecordRepository } from '../repositories/recordRepository';
import { RecordService } from './recordService';
import { optimizeSchema } from '../validators/recordSchemas';

export class FinancialService {
    private static readonly repository: RecordRepository = new RecordRepository();
    private static readonly records: RecordService = new RecordService(FinancialService.repository);

    public static async optimize(params: OptimizeParams): Promise<OptimizeResult> {
        const data: FinancialData = await this.repository.load();
        return InstallmentOptimizer.optimize(data, optimizeSchema.parse(params));
    }

    public static async save(kind: RecordKind, values: object, id?: string, revision?: number): Promise<void> {
        await this.records.save(kind, values, id, revision);
    }

    public static async delete(kind: RecordKind, id: string, revision: number): Promise<void> {
        await this.records.delete(kind, id, revision);
    }
}
