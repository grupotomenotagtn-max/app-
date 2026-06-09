import React from 'react';
import { Transaction } from '../types';
import { 
  Calendar, 
  Check, 
  AlertCircle, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight, 
  Briefcase, 
  User, 
  Bell,
  CheckSquare
} from 'lucide-react';

interface DebtReminderProps {
  transactions: Transaction[];
  onMarkAsPaid: (id: string) => void;
}

export default function DebtReminder({ transactions, onMarkAsPaid }: DebtReminderProps) {
  // Get pending transactions (Contas a Pagar e Receber)
  const pendingTx = transactions.filter(t => t.status === 'pending');

  // Sort chronologically by due date (nearest first)
  const sortedPending = [...pendingTx].sort((a, b) => {
    const dateA = a.dueDate ? new Date(a.dueDate).getTime() : 0;
    const dateB = b.dueDate ? new Date(b.dueDate).getTime() : 0;
    return dateA - dateB;
  });

  // Calculate stats
  const totalToPay = pendingTx
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalToReceive = pendingTx
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  // Helper check for "2 days before due date" alert under Section 3.5 rules
  const checkIsNear = (dueDateStr?: string): boolean => {
    if (!dueDateStr) return false;
    const dueTime = new Date(dueDateStr).getTime();
    const todayTime = new Date().getTime();
    // 2 days in milliseconds
    const twoDaysMs = 2 * 24 * 60 * 60 * 1000;
    const diff = dueTime - todayTime;
    return diff > 0 && diff <= twoDaysMs;
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 font-sans">
      
      {/* Header and alerts */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Calendar className="h-5 w-5 text-indigo-400" />
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-widest font-display">Agenda de Vencimentos</h3>
        </div>
        <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20 flex items-center">
          <Bell className="h-3 w-3 mr-1" />
          {pendingTx.length} Pendentes
        </span>
      </div>

      <p className="text-xs text-slate-400 mt-1">
        Não perca lembretes! Contas agendadas como "vou pagar/receber". Alertas aparecem como destaque 2 dias antes do prazo.
      </p>

      {/* Overview summaries */}
      <div className="grid grid-cols-2 gap-3.5 bg-slate-900/60 p-3 rounded-xl border border-slate-850">
        <div>
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">A Receber Total</span>
          <span className="text-emerald-400 font-mono font-bold text-sm block mt-0.5">
            + R$ {totalToReceive.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </span>
        </div>
        <div className="border-l border-slate-800 pl-3">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">A Pagar Total</span>
          <span className="text-rose-400 font-mono font-bold text-sm block mt-0.5">
            - R$ {totalToPay.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* Reminder List */}
      <div className="space-y-2.5 max-h-[250px] overflow-y-auto pr-1">
        {sortedPending.length === 0 ? (
          <div className="bg-slate-900/40 p-6 rounded-xl border border-dashed border-slate-850 text-center space-y-2">
            <CheckSquare className="h-7 w-7 text-slate-600 mx-auto" />
            <p className="text-slate-500 text-xs italic">Sem contas ou faturas agendadas para o período.</p>
          </div>
        ) : (
          sortedPending.map((tx) => {
            const isNear = checkIsNear(tx.dueDate);
            const formattedDate = tx.dueDate 
              ? new Date(tx.dueDate).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) 
              : 'S/D';

            return (
              <div 
                key={tx.id} 
                className={`p-3 rounded-xl border transition flex justify-between items-center bg-slate-900 ${
                  isNear 
                    ? 'border-indigo-500/40 shadow-md shadow-indigo-500/5 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.05),transparent_60%)]' 
                    : 'border-slate-850 hover:bg-slate-850'
                }`}
              >
                <div className="space-y-1 select-none flex-1">
                  
                  {/* Status pills badges */}
                  <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                    
                    <span className="text-[8px] font-sans font-extrabold uppercase py-0.5 px-1.5 bg-slate-950 text-slate-400 rounded">
                      {tx.isCompany ? 'CNPJ' : 'PESSOAL'}
                    </span>

                    <span className={`text-[8px] font-mono font-black uppercase py-0.5 px-1.5 rounded ${
                      tx.type === 'income' 
                        ? 'bg-emerald-500/20 text-emerald-400' 
                        : 'bg-rose-500/20 text-rose-400'
                    }`}>
                      {tx.type === 'income' ? 'RECEITA' : 'DESPESA'}
                    </span>

                    {isNear && (
                      <span className="text-[8px] font-semibold uppercase animate-pulse py-0.5 px-1.5 bg-indigo-500/20 text-indigo-400 font-mono flex items-center">
                        <Clock className="h-2.5 w-2.5 mr-0.5" />
                        Vence em breve!
                      </span>
                    )}
                  </div>

                  {/* Description and dues text */}
                  <h4 className="text-xs font-semibold text-slate-100 uppercase tracking-wide truncate max-w-[180px] sm:max-w-xs">{tx.description || 'Lançamento agendado'}</h4>
                  
                  <p className="text-[10px] text-slate-400 flex items-center">
                    <Calendar className="h-3 w-3 text-slate-500 mr-1" />
                    Prazo de liquidação: <strong className="text-slate-300 ml-1 font-mono">{formattedDate}</strong>
                  </p>
                </div>

                {/* Right col: Amount and confirmation check Trigger */}
                <div className="flex items-center space-x-3 ml-3 flex-shrink-0">
                  <div className="text-right">
                    <span className={`text-sm font-black font-mono block ${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {tx.type === 'income' ? '+' : '-'} R$ {tx.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  {/* Complete Payment Button */}
                  <button
                    onClick={() => onMarkAsPaid(tx.id)}
                    title="Liquidar / Marcar como pago"
                    className="p-2.5 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20 hover:bg-teal-500/20 hover:text-teal-300 transition active:scale-95 flex items-center justify-center cursor-pointer"
                  >
                    <Check className="h-4.5 w-4.5" />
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
