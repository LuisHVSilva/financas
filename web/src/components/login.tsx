import type { ReactElement } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { FirebaseService } from '../services/firebaseService';
import { FormatService } from '../services/formatService';
import { Button } from './button';
import { ThemeToggle } from './themeToggle';
interface LoginProps {
    ready: boolean;
    error: string;
    onError: (value: string) => void;
    theme: string;
    setTheme: (theme: string) => void;
}
export function Login({ ready, error, onError, theme, setTheme }: LoginProps): ReactElement {
    if (!ready) {
        return <main className="login">Carregando…</main>;
    }
    return <main className="login">
        <div className="loginbox">
            <div className="login-theme"><ThemeToggle theme={theme} setTheme={setTheme}/></div>
            <span className="brand">saldo.</span>
            <h1>Seu dinheiro, com clareza.</h1>
            <p>Controle compartilhado de gastos, metas e patrimônio.</p>
            {!FirebaseService.configured ? <p className="error">Configure web/.env conforme o README para ativar o acesso.</p> : <Button onClick={(): void => {
        if (FirebaseService.auth) {
            void signInWithPopup(FirebaseService.auth, FirebaseService.provider).catch((error: unknown): void => onError(FormatService.error(error)));
        }
    }}>Entrar com Google</Button>}
            {error && <p className="error">
                {error}
            </p>}
        </div>
    </main>;
}
