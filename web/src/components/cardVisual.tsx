import type {ReactElement} from 'react';

interface CardVisualProps {
    name?: string;
    holder?: string;
    network?: string;
}

export function CardVisual({name, holder, network}: CardVisualProps): ReactElement {
    const bank = (name || '').toLocaleLowerCase('pt-BR');
    const style = /tap.*btg/.test(bank) ? 'tap-btg' : /btg/.test(bank) ? 'btg' : /santander/.test(bank) ? 'santander' : /c6/.test(bank) ? 'c6' : /nubank|\bnu\b/.test(bank) ? 'nubank' : /ita\u00fa|itau/.test(bank) ? 'itau' : /inter/.test(bank) ? 'inter' : 'default';
    return <div className={`card-visual card-visual--${style}`}
                aria-label={[name || 'Cartão', holder, network].filter(Boolean).join(', ')}>
        <div className="card-visual-top"><span>{name || 'Seu cartão'}</span><span className="card-contactless"
                                                                                  aria-hidden="true">)))</span></div>
        <span className="card-chip" aria-hidden="true"/>
        <div className="card-visual-bottom">
            <span>{holder || 'Nome do titular'}</span><strong>{network || 'Bandeira'}</strong></div>
    </div>;
}
