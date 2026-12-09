import type { FinancialData, RecordKind } from '../../../shared/types.js';
import type { RecordValues } from '../validators/referenceValidator.js';

export interface RecordMutation {
    kind: RecordKind;
    id: string;
    revision: number;
    values: RecordValues | null;
}

export interface RecordMutationRepository {
    mutate(operation: (data: FinancialData) => RecordMutation): Promise<string>;
}
