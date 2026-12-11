import { useState, useEffect, useMemo, type ReactElement, type ReactNode, type ComponentType } from 'react';
import { BudgetEngine, CivilCalendar } from '../../shared/finance';
import type { FinancialRecord, RecordKind, Occurrence, Overview, OptimizeResult, Transaction } from '../../shared/types';
import { useFinancialData } from './hooks/useFinancialData';
import { FinancialService } from './services/financialService';
import { FormatService } from './services/formatService';
import { FinancialViewService } from './services/financialViewService';
import { menus, type PageId } from './config/menu';
import type { FormValues } from './config/formConfig';
import type { PageContext, SimulationInput } from './pages/pageContext';
import { Button } from './components/button';
import { MetricCard } from './components/metricCard';
import { TransactionTable } from './components/transactionTable';
import { Form } from './components/recordForm';
import { Login } from './components/login';
import { Navigation } from './components/navigation';
import { AccountsPage } from './pages/accountsPage';
import { BudgetsPage } from './pages/budgetsPage';
import { CalendarPage } from './pages/calendarPage';
import { CardsPage } from './pages/cardsPage';
import { CategoriesPage } from './pages/categoriesPage';
import { DashboardPage } from './pages/dashboardPage';
import { GoalsPage } from './pages/goalsPage';
import { InsightsPage } from './pages/insightsPage';
import { InstallmentsPage } from './pages/installmentsPage';
import { InvestmentsPage } from './pages/investmentsPage';
import { ProjectionPage } from './pages/projectionPage';
import { RecurrencesPage } from './pages/recurrencesPage';
import { ReportsPage } from './pages/reportsPage';
import { SettingsPage } from './pages/settingsPage';
import { SimulatorPage } from './pages/simulatorPage';
import { TransactionsPage } from './pages/transactionsPage';
import { WealthPage } from './pages/wealthPage';
const pages: Record<PageId, ComponentType<PageContext>> = {
    accounts: AccountsPage,
    budgets: BudgetsPage,
    calendar: CalendarPage,
    cards: CardsPage,
    categories: CategoriesPage,
    dashboard: DashboardPage,
    goals: GoalsPage,
    insights: InsightsPage,
    installments: InstallmentsPage,
    investments: InvestmentsPage,
    projection: ProjectionPage,
    recurrences: RecurrencesPage,
    reports: ReportsPage,
    settings: SettingsPage,
    simulator: SimulatorPage,
    transactions: TransactionsPage,
    wealth: WealthPage
};
interface ModalState {
    kind: RecordKind;
    record?: FormValues;
}
export function App(): ReactElement {
    const { user, ready, data, cdi, error, setError, refresh } = useFinancialData();
    const [manual, setManual] = useState<string>('');
    const [margin, setMargin] = useState<number>(10);
    const [page, setPage] = useState<PageId>('dashboard');
    const [period, setPeriod] = useState<string>(CivilCalendar.month(CivilCalendar.today()));
    const [modal, setModal] = useState<ModalState | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [theme, setTheme] = useState<string>(localStorage.getItem('saldo-theme') === 'dark' ? 'dark' : 'light');
    const [sim, setSim] = useState<SimulationInput>({
        amount: 300000, maxParts: 12, discount: 0, interest: 0, cardId: '', purchaseDate: CivilCalendar.today()
    });
    const [result, setResult] = useState<OptimizeResult | null>(null);
    useEffect((): void => {
        document.documentElement.dataset.theme = theme;
        localStorage.setItem('saldo-theme', theme);
    }, [theme]);
    const rate: number = manual === '' ? (cdi.value ?? 0) : Math.max(0, Math.min(100, Number(manual) || 0));
    const model: Overview = useMemo((): Overview => BudgetEngine.overview(data, period, 12, rate, margin), [data, period, rate, margin]);
    const items: Occurrence[] = model.rows.filter((item: Occurrence): boolean => CivilCalendar.month(item.date) === period);
    const expenses: Occurrence[] = items.filter((item: Occurrence): boolean => item.kind === 'expense');
    const view: FinancialViewService = new FinancialViewService(data, expenses, period);
    const save = async (kind: RecordKind, values: FormValues, record?: FormValues | null): Promise<void> => {
        await FinancialService.save(kind, values, typeof record?.id === 'string' ? record.id : undefined, typeof record?.revision === 'number' ? record.revision : undefined);
    };
    const remove = async (kind: RecordKind, record: FinancialRecord): Promise<void> => {
        if (!window.confirm('Excluir este registro?')) {
            return;
        }
        try {
            await FinancialService.delete(kind, record.id, record.revision);
        }
        catch (error: unknown) {
            setError(FormatService.error(error));
        }
    };
    const edit = (kind: RecordKind, record?: FormValues | FinancialRecord): void => {
        setModal({ kind, record: record as FormValues | undefined });
    };
    const action = (kind: RecordKind, record: FinancialRecord): ReactElement => <div className="actions">
        <Button className="quiet" onClick={(): void => edit(kind, record)}>Editar</Button>
        <Button className="quiet danger" onClick={(): void => {
        void remove(kind, record);
    }}>Excluir</Button>
    </div>;
    const add = (kind: RecordKind): ReactElement => <Button onClick={(): void => edit(kind)}>+ Novo</Button>;
    const metric = (label: string, value: ReactNode, detail?: string): ReactElement => <MetricCard label={label} value={value} detail={detail}/>;
    const rowTable = (rows: Transaction[], includeActions: boolean = false): ReactElement => <TransactionTable rows={rows} includeActions={includeActions} action={action}/>;
    if (!ready || !user) {
        return <Login ready={ready} error={error} onError={setError} theme={theme} setTheme={setTheme}/>;
    }
    const context: PageContext = {
        user, data, cdi, manual, setManual: setManual, margin, setMargin: setMargin, theme, setTheme: setTheme, period, setPeriod, model, cur: model.totals[0], items, expenses, get: view.name.bind(view), edit, action, add, balance: view.balance.bind(view), categorySpend: view.categorySpend.bind(view), cardTotal: view.cardTotal.bind(view), cardPaid: view.cardPaid.bind(view), metric, rowTable, exportData: view.exportData.bind(view), sim, setSimulation: setSim, result, setResult: setResult, loading, setLoading: setLoading, setError: setError, rate
    };
    const Page: ComponentType<PageContext> = pages[page];
    return <div className={`shell${page === 'installments' ? ' shell--installments' : ''}`}>
        <Navigation page={page} theme={theme} setTheme={setTheme} onChange={(next: PageId): void => {
        setPage(next);
        setResult(null);
    }}/>
        <main>
            <header className="top">
                <div>
                    <small>SEU PLANEJAMENTO</small>
                    <h1>
                        {menus.find((item): boolean => item[0] === page)?.[1]}
                    </h1>
                </div>
                <div className="actions">
                    {page !== 'installments' && <input aria-label="Mês" type="month" value={period} onChange={(event): void => {
        if (event.target.value) {
            setPeriod(event.target.value);
        }
    }}/>}
                    <Button className="quiet" onClick={(): void => {
        void refresh();
    }}>Atualizar CDI</Button>
                    <Button onClick={(): void => edit('transactions')}>+ Lançamento</Button>
                </div>
            </header>
            {error && <p className="error">
                {error}
            </p>}
            {cdi.value === null && manual === '' && <p className="notice">{cdi.source
                ? 'CDI indisponível: projeções temporariamente usam taxa zero. Informe um cenário em Configurações.'
                : 'Consultando o CDI para atualizar as projeções…'}</p>}
            <Page {...context}/>
        </main>
        {modal && <Form key={`${modal.kind}:${modal.record?.id || 'new'}`} {...modal} data={data} close={(): void => setModal(null)} save={save}/>}
    </div>;
}
