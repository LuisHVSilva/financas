import { IndicatorRepository, type CachedIndicator } from '../repositories/indicatorRepository.js';
import type { Indicator } from '../../../shared/types.js';
export class IndicatorService {
    public constructor(private readonly repository: IndicatorRepository) {
    }
    public async getCdi(): Promise<Indicator> {
        try {
            const response: Response = await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.4389/dados/ultimos/1?formato=json', { signal: AbortSignal.timeout(5000) });
            if (!response.ok) {
                throw new Error('BCB indisponível');
            }
            const entries: unknown = await response.json();
            if (!Array.isArray(entries) || typeof entries[0]?.data !== 'string') {
                throw new Error('Resposta BCB inválida');
            }
            const value: number = Number(entries[0].valor);
            if (!Number.isFinite(value) || value < 0 || value > 100) {
                throw new Error('CDI inválido');
            }
            const data: Indicator = { value, date: entries[0].data, source: 'BCB SGS 4389' };
            void this.repository.save(data).catch(() => {});
            return data;
        }
        catch {
            const cached: CachedIndicator | undefined = await this.repository.find().catch(() => undefined);
            if (cached) {
                return { ...cached.data, source: 'BCB SGS 4389 — cache; atualização indisponível' };
            }
            return { value: null, date: null, source: 'Indisponível; informe um cenário manual' };
        }
    }
}
