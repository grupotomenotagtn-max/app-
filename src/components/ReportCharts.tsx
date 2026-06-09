import React from 'react';
import { Transaction } from '../types';
import { CATEGORIES } from '../utils/categories';
import { 
  BarChart, 
  PieChart, 
  HelpCircle, 
  DollarSign, 
  ArrowUpRight, 
  TrendingUp, 
  Users 
} from 'lucide-react';

interface ReportChartsProps {
  transactions: Transaction[];
}

export default function ReportCharts({ transactions }: ReportChartsProps) {
  // Aggregate Company Expenses only by Category
  const companyExpenses = transactions.filter(
    t => t.isCompany && t.type === 'expense' && t.status === 'paid' && t.category !== 'pro_labore'
  );

  const totalExpenseAmount = companyExpenses.reduce((sum, t) => sum + t.amount, 0);

  // Accumulate totals by category spec
  const categoryTotals = companyExpenses.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);

  // Compile detailed list sorted by highest expense
  const reportData = Object.entries(categoryTotals).map(([catId, amount]) => {
    const spec = CATEGORIES.find(c => c.id === catId);
    const pct = totalExpenseAmount > 0 ? (amount / totalExpenseAmount) * 100 : 0;
    return {
      id: catId,
      name: spec?.name || catId,
      amount,
      pct,
      color: spec?.color || 'bg-slate-500 text-slate-100'
    };
  }).sort((a, b) => b.amount - a.amount);

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5 font-sans">
      
      {/* Header section */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <PieChart className="h-5 w-5 text-teal-400" />
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-widest font-display">Distribuição de Gastos</h3>
        </div>
        <span className="text-xs text-slate-400 font-mono">Gastos CNPJ Operacionais</span>
      </div>

      <p className="text-xs text-slate-400">
        Gráfico de distribuição de saídas operacionais da Empresa (exclui gastos pessoais e retiradas do sócio para exatidão fiscal).
      </p>

      {/* Visual representation */}
      {companyExpenses.length === 0 ? (
        <div className="p-8 text-center border border-dashed border-slate-850 rounded-xl space-y-2.5">
          <HelpCircle className="h-7 w-7 text-slate-600 mx-auto animate-pulse" />
          <p className="text-slate-500 text-xs italic">Nenhum custo operacional lançado para a Empresa.</p>
        </div>
      ) : (
        <div className="space-y-4">
          
          {/* Dynamic Stacked Vector Gauge representing Donut Wedge breakdown */}
          <div className="space-y-1.5 pt-1">
            <div className="text-[10px] font-mono text-slate-500 flex justify-between uppercase">
              <span>Distribuição Linear de Custos</span>
              <span className="text-teal-400 font-bold">Total: R$ {totalExpenseAmount.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</span>
            </div>
            
            {/* Custom high fidelity proportional stacked bar */}
            <div className="w-full h-4 rounded-xl overflow-hidden flex border border-slate-850 bg-slate-900 p-0.5">
              {reportData.map((data, idx) => (
                <div
                  key={data.id}
                  style={{ width: `${data.pct}%` }}
                  className={`${idx % 2 === 0 ? 'bg-gradient-to-r from-red-500 to-rose-400' : 'bg-gradient-to-r from-amber-500 to-yellow-400'} h-full rounded transition justify-center`}
                  title={`${data.name}: ${data.pct.toFixed(1)}%`}
                />
              ))}
            </div>
          </div>

          {/* Color list breakdown with proportional markers */}
          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {reportData.map((data, idx) => (
              <div key={data.id} className="bg-slate-900/50 hover:bg-slate-900 border border-slate-850/80 p-3 rounded-xl flex items-center justify-between text-xs transition">
                <div className="flex items-center space-x-3 truncate">
                  {/* Bullet represent color wedge */}
                  <span className={`h-2.5 w-2.5 rounded-full ${idx % 2 === 0 ? 'bg-rose-500' : 'bg-amber-500'} flex-shrink-0`} />
                  <div className="truncate">
                    <p className="font-semibold text-slate-200 capitalize truncate">{data.name}</p>
                    <p className="text-[10px] text-slate-500">Gasto operacional em conta CNPJ</p>
                  </div>
                </div>

                <div className="text-right flex-shrink-0 pl-3">
                  <span className="text-slate-100 font-bold font-mono text-xs block">R$ {data.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  <span className="text-[10px] text-indigo-400 font-mono font-medium">{data.pct.toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>

          {/* Explanatory summary of efficiency */}
          <div className="border border-slate-850 bg-slate-900/30 p-3 rounded-lg text-slate-400 text-xs leading-relaxed flex items-start space-x-2.5">
            <TrendingUp className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5 animate-bounce" />
            <div>
              <p className="text-slate-300 font-semibold text-[11px] mb-0.5">Identificação de Ralo Financeiro</p>
              <p className="text-[10px]">
                {reportData.length > 0 
                  ? `Sua maior conta de despesas é a categoria de "${reportData[0].name}" representando ${reportData[0].pct.toFixed(0)}% do total. Tente reduzir este custo para obter mais sobra de caixa.`
                  : "Nenhum dado de despesa lançada no momento."
                }
              </p>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
