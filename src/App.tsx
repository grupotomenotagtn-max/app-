import React, { useState, useEffect } from 'react';
import { UserProfile, Transaction } from './types';
import Onboarding from './components/Onboarding';
import DashboardMetrics from './components/DashboardMetrics';
import QuickRegister from './components/QuickRegister';
import SmartCalculator from './components/SmartCalculator';
import SmartInterpreter from './components/SmartInterpreter';
import DebtReminder from './components/DebtReminder';
import HistoryList from './components/HistoryList';
import ReportCharts from './components/ReportCharts';
import { 
  LayoutDashboard, 
  Calculator, 
  Sparkles, 
  CalendarCheck, 
  History, 
  PieChart, 
  TrendingUp, 
  LogOut, 
  TrendingDown, 
  Coins, 
  Award,
  ChevronRight,
  RefreshCw,
  Clock,
  Briefcase
} from 'lucide-react';

// Generates stable random UUIDs for offline demo consistency
const generateUUID = () => {
  return Math.random().toString(36).substring(2, 9);
};

// Beautiful native initial MEI mock transactions matching Section 3 conceptual criteria
const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'init-1',
    type: 'income',
    amount: 5000,
    category: 'vendas',
    isCompany: true,
    description: 'Recebimento de cliente - Contratos',
    date: new Date().toISOString().split('T')[0],
    status: 'paid'
  },
  {
    id: 'init-2',
    type: 'expense',
    amount: 2000,
    category: 'materia_prima',
    isCompany: true,
    description: 'Compra de suprimentos e matéria-prima',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'paid'
  },
  {
    id: 'init-3',
    type: 'expense',
    amount: 1200,
    category: 'aluguel_ponto',
    isCompany: true,
    description: 'Aluguel comercial',
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'paid'
  },
  {
    id: 'init-4',
    type: 'expense',
    amount: 800,
    category: 'pro_labore',
    isCompany: true,
    description: 'Retirada para despesas pessoais (Pró-labore)',
    date: new Date().toISOString().split('T')[0],
    status: 'paid'
  },
  {
    id: 'init-5',
    type: 'expense',
    amount: 300,
    category: 'gastos_pessoais',
    isCompany: false,
    description: 'Compras de supermercado - Casa do Dono',
    date: new Date().toISOString().split('T')[0],
    status: 'paid'
  },
  {
    id: 'init-6',
    type: 'expense',
    amount: 120,
    category: 'impostos',
    isCompany: true,
    description: 'DAS-MEI Mensal Guia',
    date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'pending', // Reminder account
    dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  }
];

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'register' | 'calculator' | 'ai' | 'reminders' | 'history'>('dashboard');

  // Load configuration and cached entries
  useEffect(() => {
    const cachedProfile = localStorage.getItem('rumo_profile_v1');
    const cachedTx = localStorage.getItem('rumo_transactions_v1');

    if (cachedProfile) {
      setProfile(JSON.parse(cachedProfile));
    }
    
    if (cachedTx) {
      setTransactions(JSON.parse(cachedTx));
    } else {
      setTransactions(INITIAL_TRANSACTIONS);
    }
  }, []);

  // Sync to database local storage on changes
  const saveProfile = (newProfile: UserProfile) => {
    setProfile(newProfile);
    localStorage.setItem('rumo_profile_v1', JSON.stringify(newProfile));
  };

  const saveTransactions = (updatedList: Transaction[]) => {
    setTransactions(updatedList);
    localStorage.setItem('rumo_transactions_v1', JSON.stringify(updatedList));
  };

  // Adding single item
  const handleAddTransaction = (newTx: Omit<Transaction, 'id' | 'date'> & { date?: string }) => {
    const fresh: Transaction = {
      ...newTx,
      id: `tx-${generateUUID()}`,
      date: newTx.date || new Date().toISOString().split('T')[0]
    };

    const updated = [fresh, ...transactions];
    saveTransactions(updated);
    setActiveTab('dashboard'); // return to dashboard so user can see immediate calculations
  };

  // Batch insert from AI text parser listings
  const handleAddBatchTransactions = (batch: Omit<Transaction, 'id' | 'date'>[]) => {
    const freshBatch: Transaction[] = batch.map(tx => ({
      ...tx,
      id: `tx-ai-${generateUUID()}`,
      date: new Date().toISOString().split('T')[0]
    }));

    const updated = [...freshBatch, ...transactions];
    saveTransactions(updated);
    setActiveTab('dashboard');
  };

  // Marking scheduled/pending payment as PAID (liquidado)
  const handleMarkAsPaid = (id: string) => {
    const updated = transactions.map(tx => {
      if (tx.id === id) {
        return { ...tx, status: 'paid' as const };
      }
      return tx;
    });
    saveTransactions(updated);
  };

  // Deletion operation
  const handleDeleteTransaction = (id: string) => {
    const updated = transactions.filter(tx => tx.id !== id);
    saveTransactions(updated);
  };

  // Reset demo databases
  const handleResetData = () => {
    if (window.confirm("Deseja redefinir os dados para o padrão demonstrativo do MEI?")) {
      saveTransactions(INITIAL_TRANSACTIONS);
      setActiveTab('dashboard');
    }
  };

  // Log Out / Reset whole profile wizard
  const handleClearProfile = () => {
    if (window.confirm("Atenção: Isso irá limpar seu perfil de nicho e todas as suas transações. Confirmar?")) {
      localStorage.removeItem('rumo_profile_v1');
      localStorage.removeItem('rumo_transactions_v1');
      setProfile(null);
      setTransactions(INITIAL_TRANSACTIONS);
      setActiveTab('dashboard');
    }
  };

  // If no setup recorded yet, show the Onboarding overlay card
  if (!profile || !profile.onboarded) {
    return <Onboarding onComplete={saveProfile} />;
  }

  // Get current alert indicators
  const pendingCount = transactions.filter(t => t.status === 'pending').length;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col tracking-tight font-sans selection:bg-teal-500 selection:text-white">
      {/* Dynamic accent background gradients */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_top_right,rgba(20,184,166,0.06),transparent_50%)] pointer-events-none z-0" />
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.05),transparent_50%)] pointer-events-none z-0" />

      {/* TOP DESKTOP AND MOBILE NAVIGATION HEADER */}
      <header className="sticky top-0 bg-slate-950/80 backdrop-blur-md border-b border-slate-850 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-teal-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-teal-500/10">
              <TrendingUp className="h-4.5 w-4.5 text-white" />
            </div>
            <div>
              <span className="font-display font-extrabold text-lg text-slate-100 tracking-tight block">RUMO</span>
              <span className="text-[9px] text-slate-400 font-mono tracking-widest uppercase block">FINANÇAS INTELIGENTES MEI</span>
            </div>
          </div>

          {/* Quick MEI user badge */}
          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs text-slate-300 font-medium">Conta de {profile.name}</p>
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">
                MEI {profile.niche.replace('_', ' ')}
              </p>
            </div>
            
            <div className="flex space-x-1.5">
              <button
                onClick={handleResetData}
                title="Redefinir simulador"
                className="p-2 text-slate-400 hover:text-slate-300 bg-slate-900 border border-slate-850 hover:bg-slate-850 rounded-xl transition cursor-pointer flex items-center justify-center"
              >
                <RefreshCw className="h-4 w-4" />
              </button>

              <button
                onClick={handleClearProfile}
                title="Sair / Redefinir perfil"
                className="p-2 text-rose-400 hover:text-rose-300 bg-rose-500/5 border border-rose-500/10 hover:bg-rose-500/10 rounded-xl transition cursor-pointer flex items-center justify-center"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* SYSTEM MAIN BODY CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 z-10 relative">
        
        {/* Layout: Sidebar desktop navigation (hidden on mobile, blocks on desktop lg) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* DESKTOP STICKY CONTROL RAILS PANEL (lg columns === 3) */}
          <section className="hidden lg:block lg:col-span-3 space-y-4">
            <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4 shadow-xl space-y-3">
              <p className="text-[10px] font-mono font-bold text-slate-400 tracking-wide uppercase px-2">Painel de Navegação</p>
              
              <nav className="flex flex-col space-y-1">
                {[
                  { id: 'dashboard', label: 'Resumo Saúde', icon: LayoutDashboard },
                  { id: 'register', label: 'Teclado Rápido', icon: Calculator },
                  { id: 'calculator', label: 'Feira / Eventos', icon: Coins },
                  { id: 'ai', label: 'Inteligência de IA', icon: Sparkles, badge: 'Smart' },
                  { id: 'reminders', label: 'Agenda Contas', icon: CalendarCheck, count: pendingCount },
                  { id: 'history', label: 'Livro de Caixa', icon: History }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`w-full flex items-center justify-between py-2.5 px-3 rounded-xl transition font-medium text-xs text-left cursor-pointer ${
                        isActive 
                          ? 'bg-gradient-to-r from-teal-500/10 to-indigo-500/10 text-teal-400 border-l-2 border-teal-500 font-semibold' 
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5">
                        <Icon className="h-4.5 w-4.5" />
                        <span>{tab.label}</span>
                      </div>
                      
                      {tab.badge && (
                        <span className="text-[8px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1.5 py-0.5 rounded font-black uppercase">
                          {tab.badge}
                        </span>
                      )}

                      {tab.count !== undefined && tab.count > 0 && (
                        <span className="text-[9px] font-mono bg-rose-500/15 text-rose-400 border border-rose-500/20 px-1.5 py-0.5 rounded-full font-bold">
                          {tab.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Micro instructional prompt block */}
            <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4 text-xs text-slate-400 space-y-2">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">DICA DO PROATIVO</span>
              <p className="leading-relaxed">
                Este simulador diferencia o dono do negócio: compras de supermercado ou Netflix do CPF não diminuem a margem nem o faturamento oficial corporativo do CNPJ.
              </p>
              <div className="flex justify-between items-center bg-slate-905 p-2 rounded border border-slate-850">
                <span className="text-[9px] font-mono text-slate-400">Meta Lucro:</span>
                <span className="font-mono text-teal-400 font-bold text-[10px]">R$ {profile.monthlyGoal.toLocaleString('pt-BR')}</span>
              </div>
            </div>
          </section>

          {/* DYNAMIC SCREEN CAROUSEL (lg columns === 9) */}
          <section className="col-span-1 lg:col-span-9 space-y-6">
            
            {/* SCREEN 1: DASHBOARD AND REPORT PLOTS */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* Visual Header Grid for onboarding success */}
                <div className="bg-gradient-to-br from-slate-950 to-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="absolute top-0 right-0 h-40 w-40 bg-teal-500/5 rounded-full blur-2xl pointer-events-none" />
                  <div className="space-y-1">
                    <h2 className="text-xl font-display font-black text-slate-100 tracking-tight flex items-center">
                      Boa noite, {profile.name}! 👋
                    </h2>
                    <p className="text-xs text-slate-400">
                      Ramo de <strong className="text-teal-400 uppercase tracking-wider text-[10px]">{profile.niche.replace('_', ' ')}</strong> ativo no painel RUMO. Veja a saúde consolidada do seu caixa.
                    </p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('register')}
                    className="py-2.5 px-4 bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold font-display uppercase tracking-wider rounded-xl transition shadow-lg shadow-teal-500/15 flex items-center justify-center space-x-1 hover:scale-102 active:scale-98 cursor-pointer"
                  >
                    <span>Lançar Movimentação</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Core metrics indicators */}
                <DashboardMetrics transactions={transactions} profile={profile} />

                {/* Sub plots: split graphs side-by-side on wide screens */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <ReportCharts transactions={transactions} />
                  <DebtReminder transactions={transactions} onMarkAsPaid={handleMarkAsPaid} />
                </div>
              </div>
            )}

            {/* SCREEN 2: QUICK KEYPAD TRANS REGISTER */}
            {activeTab === 'register' && (
              <div className="max-w-md mx-auto space-y-4">
                <div>
                  <h2 className="text-xl font-display font-black text-slate-100">Registrar Finanças</h2>
                  <p className="text-xs text-slate-400">Insira valores e categorias em até 3 toques com o painel físico.</p>
                </div>
                <QuickRegister profile={profile} onSave={handleAddTransaction} />
              </div>
            )}

            {/* SCREEN 3: HIGH TRAFFIC EVENT SUMS */}
            {activeTab === 'calculator' && (
              <div className="max-w-md mx-auto space-y-4">
                <div>
                  <h2 className="text-xl font-display font-black text-slate-100">Calculadora de Eventos</h2>
                  <p className="text-xs text-slate-400">Agrupe vendas rápidas e finalize o dia gerando um único lançamento consolidado.</p>
                </div>
                <SmartCalculator onSaveSingleTransaction={handleAddTransaction} />
              </div>
            )}

            {/* SCREEN 4: AI TEXT STATEMENT INTERPRETER */}
            {activeTab === 'ai' && (
              <div className="max-w-2xl mx-auto space-y-4">
                <div>
                  <h2 className="text-xl font-display font-black text-slate-100 flex items-center">
                    <Sparkles className="h-5 w-5 text-indigo-400 mr-2" />
                    Balanço por Áudio ou Texto
                  </h2>
                  <p className="text-xs text-slate-400">Cole ou copie relatórios corridos de faturamento. Nossa inteligência fará a partilha e o balanço em lote.</p>
                </div>
                <SmartInterpreter onConfirmBatch={handleAddBatchTransactions} />
              </div>
            )}

            {/* SCREEN 5: SCHEDULED BILL REMINDERS */}
            {activeTab === 'reminders' && (
              <div className="max-w-xl mx-auto space-y-4">
                <div>
                  <h2 className="text-xl font-display font-black text-slate-100">Agenda de Vencimentos</h2>
                  <p className="text-xs text-slate-400">Monitore obrigações fiscais (DAS) e controle contas a pagar e receber do mês de forma integrada.</p>
                </div>
                <DebtReminder transactions={transactions} onMarkAsPaid={handleMarkAsPaid} />
              </div>
            )}

            {/* SCREEN 6: DETAILED HISTORY CACHE LIST */}
            {activeTab === 'history' && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-display font-black text-slate-100">Livro de Movimentações</h2>
                  <p className="text-xs text-slate-400">Verifique, altere ou remova lançamentos armazenados sob os filtros de caixa.</p>
                </div>
                <HistoryList transactions={transactions} onDeleteTransaction={handleDeleteTransaction} />
              </div>
            )}

          </section>

        </div>
      </main>

      {/* MOBILE INTEGRATED SLIDING NAVIGATION RAIL SHIFT BAR (Bottom - hidden on desktop lg) */}
      <footer className="sticky bottom-0 bg-slate-950 border-t border-slate-850 py-2.5 z-20 pb-safe-bottom lg:hidden shadow-lg">
        <div className="grid grid-cols-6 gap-1 px-1.5">
          {[
            { id: 'dashboard', label: 'Resumo', icon: LayoutDashboard },
            { id: 'register', label: 'Teclado', icon: Calculator },
            { id: 'calculator', label: 'Caixa', icon: Coins },
            { id: 'ai', label: 'IA Plan', icon: Sparkles },
            { id: 'reminders', label: 'Agenda', icon: CalendarCheck, alert: pendingCount > 0 },
            { id: 'history', label: 'Histórico', icon: History }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-1 rounded-xl flex flex-col items-center justify-center space-y-1 relative text-[10px] font-medium leading-none cursor-pointer ${
                  isActive 
                    ? 'text-teal-400 font-bold' 
                    : 'text-slate-500 hover:text-slate-400'
                }`}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {/* Alert notification bullet */}
                  {tab.alert && (
                    <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-rose-500 border border-slate-950 animate-ping" />
                  )}
                </div>
                <span className="scale-90 font-sans tracking-tight">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </footer>
    </div>
  );
}
