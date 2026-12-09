import type { FinancialData, FinancialRecord, RecordKind } from '../../../shared/types.js';
import type { RecordMutationRepository, RecordMutation } from '../repositories/recordMutation.js';
import { ReferenceValidator, type RecordValues } from '../validators/referenceValidator.js';
import { schemas } from '../validators/recordSchemas.js';

export class RecordService {
    private readonly validator: ReferenceValidator = new ReferenceValidator();
    public constructor(private readonly repository: RecordMutationRepository) {
    }

    public async save(kind: RecordKind, values: object, id?: string, revision?: number): Promise<string> {
        const recordId: string = id ?? crypto.randomUUID();
        return this.repository.mutate((data: FinancialData): RecordMutation => {
            if (id) {
                this.checkRevision(data, kind, id, revision);
            }
            const parsed: RecordValues = schemas[kind].parse(values);
            this.validator.validate(kind, parsed, data, recordId);
            const clean: RecordValues = Object.fromEntries(Object.entries(parsed).filter((entry: [string, unknown]): boolean => entry[1] !== undefined));
            return { kind, id: recordId, revision: id ? Number(revision) + 1 : 1, values: clean };
        });
    }

    public async delete(kind: RecordKind, id: string, revision: number): Promise<string> {
        return this.repository.mutate((data: FinancialData): RecordMutation => {
            this.checkRevision(data, kind, id, revision);
            this.validator.validateDeletion(kind, id, data);
            return { kind, id, revision, values: null };
        });
    }

    private checkRevision(data: FinancialData, kind: RecordKind, id: string, revision?: number): void {
        const previous: FinancialRecord | undefined = data[kind].find((item: FinancialRecord): boolean => item.id === id);
        if (!previous || previous.revision !== revision) {
            throw new Error('Dados alterados por outro acesso. Feche o formulário e tente novamente.');
        }
    }
}
