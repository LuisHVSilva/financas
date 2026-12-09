import type { ReactElement } from 'react';
import { Button } from '../components/button';
import { Field } from '../components/field';
import { Section } from '../components/section';
import type { PageContext } from './pageContext';
export function SettingsPage(context: PageContext): ReactElement {
    const { manual, setManual, margin, setMargin, theme, setTheme, user, exportData } = context;
    return <Section title={<>Preferências desta sessão</>}>
        <div className="formgrid">
            <Field label="Margem de segurança (%)">
                <input type="number" min="0" max="100" value={margin} onChange={e => setMargin(Math.min(100, Math.max(0, Number(e.target.value))))}/>
            </Field>
            <Field label="Cenário CDI anual (vazio = automático)">
                <input type="number" value={manual} onChange={e => setManual(e.target.value)}/>
            </Field>
            <Field label="Tema">
                <select value={theme} onChange={e => setTheme(e.target.value)}>
                    <option value="light">Claro</option>
                    <option value="dark">Escuro</option>
                </select>
            </Field>
        </div>
        <p>Conta: {user.email}. Dados compartilhados, sincronizados em tempo real pelo Firestore.</p>
        <Button onClick={exportData}>Exportar dados JSON</Button>
    </Section>;
}
