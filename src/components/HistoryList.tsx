import React, { useState } from 'react';
import { Transaction } from '../types';
import { CATEGORIES } from '../utils/categories';
import { 
  Search, 
  Trash2, 
  Tag, 
  Briefcase, 
  User, 
  ArrowUpRight, 
  ArrowDownRight, 
  SlidersHorizontal,
  XCircle,
  HelpCircle,
  AlertCircle,
  Calendar,
  Filter
} from 'lucide-react';

interface HistoryListProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
}

export default function HistoryList({ transactions, onDeleteTransaction }: HistoryListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCompany, setFilterCompany] = useState<'all' | 'company' | 'personal'>('all');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'paid' | 'pending'>('all');

  // Multi-layered filtering logic
  const filteredTx = transactions.filter((tx) => {
    // 1. Search term
    const matchesSearch = 
      tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.category.toLowerCase().includes(searchTerm.toLowerCase());

    // 2. Company vs Personal
    const matchesCompany = 
      filterCompany === 'all' ||
      (filterCompany === 'company' && tx.isCompany) ||
      (filterCompany === 'personal' && !tx.isCompany);

    // 3. Receipts vs Expenses
    const matchesType =
      filterType === 'all' ||
      tx.type === filterType;

    // 4. Paid vs Scheduled (pending)
    const matchesStatus =
      filterStatus === 'all' ||
      tx.status === filterStatus;

    return matchesSearch && matchesCompany && matchesType && matchesStatus;
  });

  // Sort: show latest transactions first
  const sortedTx = [...filteredTx].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 font-sans">
      
      {/* Header and counter tags */}
      <div className="flex justify-between items-center pb-2 border-b border-slate-900">
        <h3 className="text-sm font-bold text-slate-100 uppercase tracking-widest font-display">Histórico de Movimentações</h3>
        <span className="text-xs text-slate-500 font-bold font-mono bg-slate-900 border border-slate-850 px-2.5 py-1 rounded-lg">
          {sortedTx.length} Registros
        </span>
      </div>

      {/* SEARCH AND CONTROLS */}
      <div className="space-y-3">
        {/* Term lookup */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Search className="h-4.5 w-4.5" />
          </div>
          <input
            type="text"
            placeholder="Pesquisar por descrição ou categoria..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500/50"
          />
        </div>

        {/* DETAILED FILTERS ACCORDION LAYOUT */}
        <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-850/80 space-y-2.5">
          <div className="flex items-center text-[10px] text-slate-400 font-mono tracking-wider uppercase">
            <SlidersHorizontal className="h-3 w-3 mr-1.5 text-teal-400" />
            <span>Filtros do Livro de Caixa</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            
            {/* Filter 1: Persona */}
            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 font-mono">ORGANIZAÇÃO</span>
              <select
                value={filterCompany}
                onChange={(e: any) => setFilterCompany(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg text-[10px] py-1 px-1.5 text-slate-300 focus:outline-none"
              >
                <option value="all">Filtrar Todos</option>
                <option value="company">Da Empresa</option>
                <option value="personal">Pessoal</option>
              </select>
            </div>

            {/* Filter 2: Type In/Out */}
            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 font-mono">FLUXO</span>
              <select
                value={filterType}
                onChange={(e: any) => setFilterType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg text-[10px] py-1 px-1.5 text-slate-300 focus:outline-none"
              >
                <option value="all">Todos Fluxos</option>
                <option value="income">Entrada (+)</option>
                <option value="expense">Saída (-)</option>
              </select>
            </div>

            {/* Filter 3: Pending/Paid state */}
            <div className="space-y-1">
              <span className="text-[9px] text-slate-500 font-mono">LOGÍSTICA</span>
              <select
                value={filterStatus}
                onChange={(e: any) => setFilterStatus(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg text-[10px] py-1 px-1.5 text-slate-300 focus:outline-none"
              >
                <option value="all">Fato/Previsão</option>
                <option value="paid">Quitados (Fato)</option>
                <option value="pending">Agendados</option>
              </select>
            </div>

          </div>
        </div>
      </div>

      {/* FILTERED TRANSACTIONS LEDGER BODY */}
      <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
        {sortedTx.length === 0 ? (
          <div className="bg-slate-900/20 p-8 rounded-xl border border-dashed border-slate-850 text-center space-y-2">
            <HelpCircle className="h-8 w-8 text-slate-600 mx-auto animate-pulse" />
            <p className="text-slate-500 text-xs italic">Nenhuma transação encontrada com esses filtros do livro.</p>
          </div>
        ) : (
          sortedTx.map((tx) => {
            const spec = CATEGORIES.find(c => c.id === tx.category);
            const dateObj = new Date(tx.date + 'T12:00:00'); // avoid timezone offset issues
            const formattedDate = dateObj.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

            return (
              <div 
                key={tx.id} 
                className="bg-slate-900 border border-slate-850/80 p-3 rounded-xl hover:bg-slate-850/50 hover:border-slate-700/80 transition flex justify-between items-center group text-xs text-slate-200"
              >
                <div className="space-y-1 flex-1 pr-3">
                  <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                    
                    {/* Persona label */}
                    {tx.isCompany ? (
                      <span className="text-[8px] font-sans font-extrabold uppercase py-0.5 px-1.5 bg-teal-500/10 text-teal-300 rounded border border-teal-500/10 flex items-center">
                        <Briefcase className="h-2 w-2 mr-1" />
                        Empresa
                      </span>
                    ) : (
                      <span className="text-[8px] font-sans font-extrabold uppercase py-0.5 px-1.5 bg-violet-500/10 text-violet-300 rounded border border-violet-500/10 flex items-center">
                        <User className="h-2 w-2 mr-1" />
                        Pessoal
                      </span>
                    )}

                    {/* Status badge */}
                    {tx.status === 'pending' ? (
                      <span className="text-[8px] font-mono font-bold uppercase py-0.5 px-1 bg-indigo-500/10 text-indigo-400 rounded">
                        Agendado
                      </span>
                    ) : (
                      <span className="text-[8px] font-mono font-bold uppercase py-0.5 px-1 bg-slate-950 text-slate-400 rounded">
                        Pago
                      </span>
                    )}

                    {/* Category Label */}
                    <span className="text-[8px] py-0.5 px-1 bg-slate-950 rounded text-slate-400 max-w-[80px] truncate" title={spec?.name || tx.category}>
                      {spec?.name || tx.category || 'Outros'}
                    </span>
                  </div>

                  <p className="font-semibold text-slate-100 uppercase tracking-wider text-xs truncate max-w-[150px] sm:max-w-xs">{tx.description || "Transação sem descrição"}</p>
                  
                  <span className="text-[9px] text-slate-500 font-mono block">Data: {formattedDate} {tx.status === 'pending' && `(Vence ${tx.dueDate ? new Date(tx.dueDate + 'T12:00:00').toLocaleDateString('pt-BR') : ''})`}</span>
                </div>

                {/* Right block: values and removal tools */}
                <div className="flex items-center space-x-3 flex-shrink-0">
                  <span className={`font-mono font-bold text-sm ${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {tx.type === 'income' ? '+' : '-'} R$ {tx.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>

                  <button
                    onClick={() => onDeleteTransaction(tx.id)}
                    title="Remover transação"
                    className="p-1 px-1.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/15 hover:bg-rose-500 text-white transition md:opacity-0 group-hover:opacity-100 cursor-pointer text-[10px] flex items-center justify-center space-x-1"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
