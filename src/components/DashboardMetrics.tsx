import React from 'react';
import { Transaction, UserProfile, TrafficLightStatus } from '../types';
import { CATEGORIES } from '../utils/categories';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Percent, 
  Briefcase, 
  User, 
  ArrowUpRight, 
  ArrowDownRight 
} from 'lucide-react';

interface DashboardMetricsProps {
  transactions: Transaction[];
  profile: UserProfile;
}

export default function DashboardMetrics({ transactions, profile }: DashboardMetricsProps) {
  // Filter for paid transactions this month (standard cash regime)
  const paidTx = transactions.filter(t => t.status === 'paid');

  // 1. Company Calculations
  const companyRevenues = paidTx
    .filter(t => t.isCompany && t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const rawMaterialCosts = paidTx
    .filter(t => t.isCompany && t.type === 'expense' && t.category === 'vendas_materia_prima' || t.category === 'materia_prima')
    .reduce((sum, t) => sum + t.amount, 0);

  const overheadExpenses = paidTx
    .filter(t => t.isCompany && t.type === 'expense' && t.category !== 'pro_labore' && t.category !== 'materia_prima' && t.category !== 'vendas_materia_prima')
    .reduce((sum, t) => sum + t.amount, 0);

  const proLaboreWithdrawn = paidTx
    .filter(t => t.isCompany && t.type === 'expense' && t.category === 'pro_labore')
    .reduce((sum, t) => sum + t.amount, 0);

  // Formulas from Section 5
  const faturamento = companyRevenues;
  const lucroBruto = faturamento - rawMaterialCosts;
  const lucroLiquido = faturamento - rawMaterialCosts - overheadExpenses;
  const caixaEmpresa = lucroLiquido - proLaboreWithdrawn;
  const margemLucro = faturamento > 0 ? (lucroLiquido / faturamento) * 100 : 0;

  // 2. Personal Calculations (Seu Bolso)
  const personalRevenues = paidTx
    .filter(t => !t.isCompany && t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const personalExpenses = paidTx
    .filter(t => !t.isCompany && t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  // "O pro-labore (retirada do dono) é sempre uma saída da empresa e uma entrada para o pessoal"
  const totalPersonalRevenue = personalRevenues + proLaboreWithdrawn;
  const caixaPessoal = totalPersonalRevenue - personalExpenses;

  // 3. Traffic Light Status (Semáforo de Saúde do Caixa)
  const getTrafficLight = (): TrafficLightStatus => {
    if (caixaEmpresa < 0 || (faturamento > 0 && (rawMaterialCosts + overheadExpenses + proLaboreWithdrawn) > faturamento)) {
      return {
        status: 'red',
        label: 'Atenção Crítica',
        message: 'Seu caixa ou resultado operacional está negativo. Reduza despesas imediatamente.'
      };
    }
    const withdrawalRatio = lucroLiquido > 0 ? (proLaboreWithdrawn / lucroLiquido) : 0;
    if (margemLucro < 20 || withdrawalRatio > 0.5) {
      return {
        status: 'yellow',
        label: 'Sinal de Alerta',
        message: margemLucro < 20 
          ? 'Margem de lucro abaixo de 20%. Ajuste seus preços ou diminua os custos.' 
          : 'Você está retirando mais do que 50% de todo o lucro do negócio!'
      };
    }
    return {
      status: 'green',
      label: 'Saúde Excelência',
      message: 'Negócio crescendo saudável! Margem sob controle e retiradas sustentáveis.'
    };
  };

  const trafficLight = getTrafficLight();

  // 4. Progress goal
  const goalProgress = profile.monthlyGoal > 0 ? Math.min((lucroLiquido / profile.monthlyGoal) * 100, 100) : 0;

  return (
    <div className="space-y-6 font-sans">
      
      {/* 1. SECTOR SPLIT BOARDS: Empresa vs Bolso (Owner vs Business) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* CARD EMPRESA (Caixa CNPJ) */}
        <div className="bg-gradient-to-br from-slate-950 to-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden transition duration-300 hover:border-slate-700">
          <div className="absolute top-0 right-0 h-24 w-24 bg-teal-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400">
              <Briefcase className="h-5 w-5" />
            </div>
            <span className="text-xs font-mono font-bold uppercase py-1 px-2.5 rounded-full bg-teal-500/10 text-teal-300 border border-teal-500/20">
              CAIXA DO NEGÓCIO (CNPJ)
            </span>
          </div>
          <p className="text-xs text-slate-400 uppercase tracking-wider font-mono">Dinheiro da Empresa</p>
          <h3 className="text-3xl font-display font-black text-slate-100 mt-1">
            R$ {caixaEmpresa.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h3>
          
          <div className="grid grid-cols-2 gap-2 mt-5 pt-4 border-t border-slate-800/60 text-xs">
            <div>
              <span className="text-slate-500 block font-sans">Total Recebido:</span>
              <span className="text-emerald-400 font-bold font-mono flex items-center mt-0.5">
                <ArrowUpRight className="h-3 w-3 mr-0.5 inline" />
                + R$ {faturamento.toLocaleString('pt-BR')}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block font-sans">Despesas e Custos:</span>
              <span className="text-red-400 font-bold font-mono flex items-center mt-0.5">
                <ArrowDownRight className="h-3 w-3 mr-0.5 inline" />
                - R$ {(rawMaterialCosts + overheadExpenses).toLocaleString('pt-BR')}
              </span>
            </div>
          </div>
        </div>

        {/* CARD PESSOAL (Seu Bolso) */}
        <div className="bg-gradient-to-br from-slate-950 to-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg relative overflow-hidden transition duration-300 hover:border-slate-700">
          <div className="absolute top-0 right-0 h-24 w-24 bg-violet-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 rounded-xl bg-violet-500/10 text-violet-400">
              <User className="h-5 w-5" />
            </div>
            <span className="text-xs font-mono font-bold uppercase py-1 px-2.5 rounded-full bg-violet-500/10 text-violet-300 border border-violet-500/20">
              SEU BOLSO (CPF)
            </span>
          </div>
          <p className="text-xs text-slate-400 uppercase tracking-wider font-mono">Dinheiro Pessoal</p>
          <h3 className="text-3xl font-display font-black text-slate-100 mt-1">
            R$ {caixaPessoal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h3>

          <div className="grid grid-cols-2 gap-2 mt-5 pt-4 border-t border-slate-800/60 text-xs">
            <div>
              <span className="text-slate-500 block font-sans">Suas Retiradas:</span>
              <span className="text-indigo-400 font-bold font-mono flex items-center mt-0.5" title="Seu pró-labore">
                <ArrowUpRight className="h-3 w-3 mr-0.5 inline" />
                + R$ {proLaboreWithdrawn.toLocaleString('pt-BR')}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block font-sans">Gastos Pessoais:</span>
              <span className="text-rose-400 font-bold font-mono flex items-center mt-0.5">
                <ArrowDownRight className="h-3 w-3 mr-0.5 inline" />
                - R$ {personalExpenses.toLocaleString('pt-BR')}
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* 2. SEMÁFORO DE SALUD (Health Gauge Traffic Light) */}
      <div className={`p-4 rounded-xl border flex items-start space-x-3 transition-colors duration-300 ${
        trafficLight.status === 'green' ? 'bg-emerald-950/20 border-emerald-500/30' :
        trafficLight.status === 'yellow' ? 'bg-amber-950/20 border-amber-500/30' :
        'bg-rose-950/20 border-rose-500/30'
      }`}>
        <div className="flex-shrink-0 mt-0.5">
          {trafficLight.status === 'green' ? (
            <div className="relative flex h-5 w-5 justify-center items-center">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-30"></span>
              <CheckCircle className="h-5 w-5 text-emerald-400" />
            </div>
          ) : trafficLight.status === 'yellow' ? (
            <div className="relative flex h-5 w-5 justify-center items-center">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-30"></span>
              <AlertTriangle className="h-5 w-5 text-amber-400" />
            </div>
          ) : (
            <div className="relative flex h-5 w-5 justify-center items-center">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-35"></span>
              <XCircle className="h-5 w-5 text-red-400" />
            </div>
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <p className={`text-sm font-semibold uppercase tracking-wider font-display ${
              trafficLight.status === 'green' ? 'text-emerald-400' :
              trafficLight.status === 'yellow' ? 'text-amber-400' :
              'text-red-400'
            }`}>
              {trafficLight.label}
            </p>
            <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
            <span className="text-xs text-slate-400 font-medium">Análise de IA de Fluxo</span>
          </div>
          <p className="text-xs text-slate-300 mt-1 font-sans">{trafficLight.message}</p>
        </div>
      </div>

      {/* 3. RETIRADAS WARNING & EXPLANATIONAL METRICS BOX */}
      {proLaboreWithdrawn > 0 && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <p className="text-xs text-slate-400">
              Retiradas vs. Lucro do Negócio
            </p>
            <h4 className="text-sm font-semibold text-slate-200 mt-0.5">
              Você já retirou <span className="text-sky-400 font-mono font-bold">R$ {proLaboreWithdrawn.toLocaleString('pt-BR')}</span> este mês.
            </h4>
          </div>
          <div className="text-xs text-slate-400 border-t md:border-t-0 md:border-l border-slate-800 pt-2.5 md:pt-0 md:pl-4">
            <span>Sobra limpo em caixa na empresa: </span>
            <span className={`font-mono font-bold block text-sm mt-0.5 ${caixaEmpresa >= 0 ? 'text-teal-400' : 'text-rose-400'}`}>
              R$ {caixaEmpresa.toLocaleString('pt-BR')}
            </span>
          </div>
        </div>
      )}

      {/* 4. PROGRESS BAR: PROFIT TARGET */}
      <div className="bg-slate-950 border border-slate-850 rounded-xl p-4">
        <div className="flex justify-between items-center mb-2">
          <div>
            <h4 className="text-xs text-slate-400 uppercase tracking-wider font-mono">Meta de Lucro Líquido</h4>
            <div className="flex items-center space-x-1.5 mt-0.5">
              <span className="text-slate-100 font-bold text-sm">
                R$ {lucroLiquido.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
              </span>
              <span className="text-slate-500 text-xs">/ R$ {profile.monthlyGoal.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}</span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-500/10 py-1 px-2.5 rounded-lg border border-indigo-500/20">
              {goalProgress.toFixed(0)}% Atingido
            </span>
          </div>
        </div>
        
        {/* Modern high-fidelity Progress Bar */}
        <div className="w-full h-3 rounded-full bg-slate-850 p-0.5 overflow-hidden border border-slate-800">
          <div 
            className="h-full rounded-full bg-gradient-to-r from-teal-400 via-sky-400 to-indigo-500 transition-all duration-700 ease-out shadow-inner"
            style={{ width: `${goalProgress}%` }}
          />
        </div>

        {/* Micro financial health tags */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4 pt-3 border-t border-slate-900 text-xs">
          <div>
            <span className="text-slate-500 block">Lucro Líquido:</span>
            <span className={`font-mono font-bold ${lucroLiquido >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              R$ {lucroLiquido.toLocaleString('pt-BR')}
            </span>
          </div>
          <div>
            <span className="text-slate-500 block">Margem de Lucro MEI:</span>
            <span className="text-slate-200 font-mono font-bold flex items-center">
              <Percent className="h-3 w-3 text-slate-400 mr-0.5" />
              {margemLucro.toFixed(1)}%
            </span>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <span className="text-slate-500 block">Status de Retirada:</span>
            <span className={`font-medium ${proLaboreWithdrawn <= (lucroLiquido * 0.5) ? 'text-emerald-400' : 'text-amber-400'}`}>
              {proLaboreWithdrawn === 0 ? 'Nenhuma efetuada' : proLaboreWithdrawn <= (lucroLiquido * 0.5) ? 'Sustentável' : 'Alerta: Elevado'}
            </span>
          </div>
        </div>
      </div>

    </div>
  );
}
