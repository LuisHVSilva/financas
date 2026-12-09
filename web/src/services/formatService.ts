export class FormatService {
    public static money(cents: number): string {
        return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
    public static error(error: unknown): string {
        return error instanceof Error ? error.message : 'Não foi possível concluir a operação.';
    }
}
