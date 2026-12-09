import type { Card } from '../../../shared/types';

export function cardLabel(card: Card): string {
    return [card.name, card.holder, card.network].filter(Boolean).join(' · ');
}
