import { createRoot } from 'react-dom/client';
import { App } from './app';
import './styles/main.scss';
const root: HTMLElement | null = document.getElementById('root');
if (!root) {
    throw new Error('Elemento root não encontrado.');
}
createRoot(root).render(<App />);
if ('serviceWorker' in navigator && import.meta.env.PROD) {
    void navigator.serviceWorker.register('/sw.js').catch(console.warn);
}
