import React, { useState } from 'react';
import { Transaction, SmartInterpretationResult } from '../types';
import { CATEGORIES } from '../utils/categories';
import { 
  Sparkles, 
  Send, 
  HelpCircle, 
  CheckCircle, 
  AlertTriangle, 
  TrendingUp, 
  Shuffle, 
  Check, 
  X, 
  Loader2,
  PiggyBank,
  Briefcase
} from 'lucide-react';

interface SmartInterpreterProps {
  onConfirmBatch: (transactions: Omit<Transaction, 'id' | 'date'>[]) => void;
}

export default function SmartInterpreter({ onConfirmBatch }: SmartInterpreterProps) {
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SmartInterpretationResult | null>(null);

  // Ready-to-use quick prompts for user convenience
  const PRESETS = [
    {
      title: "Exemplo Integrado da MEI",
      text: "Recebi R$ 5.000 de um cliente, mas gastei R$ 2.000 de matéria-prima, paguei R$ 800 do meu salário e R$ 1.200 de aluguel do ponto."
    },
    {
      title: "Vendas e Luz Comercial",
      text: "Vendi R$ 1.200 ontem em mercadorias. E agendei o pagamento da conta de luz de R$ 340 que vence no dia 15 de Junho."
    },
    {
      title: "Retirada Pessoal",
      text: "Fiz um saque de R$ 1.500 como pró-labore. Depois paguei R$ 300 de compras de mercado da minha casa no meu cartão pessoal."
    }
  ];

  const handleApplyPreset = (text: string) => {
    setInputText(text);
    setResult(null);
    setError(null);
  };

  const handleInterpret = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/interpret', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: inputText,
          currentDate: new Date().toISOString().split('T')[0]
        })
      });

      if (!response.ok) {
        throw new Error("Falha ao comunicar com o interpretador financeiro.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError("Ops! Desculpe, não conseguimos analisar seu texto agora. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (!result) return;
    onConfirmBatch(result.transactions);
    setResult(null);
    setInputText('');
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5 font-sans">
      
      {/* Visual Header */}
      <div className="space-y-1">
        <div className="flex items-center space-x-2">
          <div className="bg-indigo-500/10 text-indigo-400 p-1.5 rounded-lg border border-indigo-500/10">
            <Sparkles className="h-4.5 w-4.5 text-indigo-400 animate-pulse" />
          </div>
          <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-display">Interpretador Financeiro de IA</h3>
        </div>
        <p className="text-xs text-slate-400">
          Escreva ou conte seu dia financeiro normalmente. Nossa inteligência decifra o seu bolso pessoal, despesas de faturamento e registra tudo em lote.
        </p>
      </div>

      {/* Try-out Interactive clickers */}
      <div className="space-y-2">
        <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500">Toque para experimentar um caso real:</span>
        <div className="flex flex-col sm:flex-row gap-2">
          {PRESETS.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleApplyPreset(p.text)}
              className="text-left py-2 px-3 bg-slate-900 border border-slate-850 hover:bg-slate-850 hover:border-slate-800 text-slate-300 text-xs rounded-xl truncate flex items-center space-x-1.5 transition"
            >
              <Shuffle className="h-3 w-3 text-indigo-400 flex-shrink-0" />
              <span className="truncate">{p.title}</span>
            </button>
          ))}
        </div>
      </div>

      {/* INPUT EDITOR AREA */}
      <div className="space-y-2 relative">
        <textarea
          rows={4}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ex: Recebi R$ 350 em PIX de uma consultoria, paguei R$ 120 de matéria-prima e separei R$ 150 para pagar a conta de internet pessoal amanhã."
          className="w-full bg-slate-900 border border-slate-800 rounded-xl p-4 text-slate-200 placeholder-slate-500 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
        />
        
        <div className="flex justify-between items-center text-xs">
          <span className="text-[10px] text-slate-500 flex items-center">
            <HelpCircle className="h-3.5 w-3.5 mr-1" />
            Max 400 caracteres
          </span>
          <button
            onClick={handleInterpret}
            disabled={loading || !inputText.trim()}
            className="py-2 px-5 bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white font-bold rounded-xl space-x-2 flex items-center shadow-lg shadow-indigo-600/15 disabled:opacity-40 disabled:cursor-not-allowed transition active:scale-95 text-xs"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Analisando...</span>
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                <span>Interpretar Texto</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* PROPOSALS SHOWCASE BOX */}
      {result && (
        <div className="border border-indigo-500/25 bg-slate-900/40 rounded-xl p-4 space-y-4 animate-fadeIn">
          
          {/* Output Simulation Overview */}
          <div className="flex justify-between items-start pb-3 border-b border-slate-850">
            <div>
              <span className="text-[9px] font-mono font-bold text-indigo-400 uppercase tracking-widest block">Proposta de Lançamento</span>
              <h4 className="text-sm font-bold text-slate-200 mt-0.5">Detectamos {result.transactions.length} movimentações distintas:</h4>
            </div>
            <button 
              onClick={() => setResult(null)} 
              className="text-slate-500 hover:text-slate-400 p-1"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* List of interpreted items */}
          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {result.transactions.map((tx, idx) => {
              const spec = CATEGORIES.find(c => c.id === tx.category || c.id === 'despesas_outros');
              return (
                <div key={idx} className="bg-slate-950 border border-slate-850 p-3 rounded-lg flex justify-between items-center text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className={`py-0.5 px-2 rounded font-mono text-[9px] font-bold ${
                        tx.type === 'income' 
                          ? 'bg-emerald-500/20 text-emerald-300' 
                          : 'bg-rose-500/20 text-rose-300'
                      }`}>
                        {tx.type === 'income' ? 'ENTRADA' : 'SAÍDA'}
                      </span>

                      <span className={`py-0.5 px-2 rounded text-[9px] font-bold ${
                        tx.isCompany 
                          ? 'bg-teal-500/20 text-teal-300' 
                          : 'bg-violet-500/20 text-violet-300'
                      }`}>
                        {tx.isCompany ? 'EMPRESA' : 'PESSOAL'}
                      </span>

                      {tx.status === 'pending' && (
                        <span className="bg-indigo-500/20 text-indigo-300 rounded text-[9px] px-1 font-bold">AGENDADO</span>
                      )}
                    </div>
                    
                    <p className="font-semibold text-slate-100">{tx.description || "Sem descrição"}</p>
                    <p className="text-[10px] text-slate-400">Categoria: <strong className="text-slate-300">{tx.category || "Outros"}</strong></p>
                  </div>

                  <span className={`text-sm font-mono font-bold ${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {tx.type === 'income' ? '+' : '-'} R$ {tx.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Brief simulation comparison results */}
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-850 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-500 uppercase text-[9px] block">Impacto Caixa Empresa</span>
              <span className={`font-mono font-bold font-display ${result.summary.saldoEmpresa >= 0 ? 'text-teal-400' : 'text-red-400'}`}>
                R$ {result.summary.saldoEmpresa.toLocaleString('pt-BR')}
              </span>
            </div>
            <div>
              <span className="text-slate-500 uppercase text-[9px] block">Injetado Bolso Pessoal</span>
              <span className="text-violet-400 font-mono font-bold font-display">
                R$ {result.summary.saldoPessoal.toLocaleString('pt-BR')}
              </span>
            </div>
          </div>

          {/* Accept entire Batch button */}
          <button
            onClick={handleConfirm}
            className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center space-x-1.5 shadow-lg shadow-emerald-500/20 active:scale-98 transition"
          >
            <CheckCircle className="h-4 w-4" />
            <span>Confirmar {result.transactions.length} Lançamentos em Lote</span>
          </button>

        </div>
      )}

      {/* Loading state message or error alerts */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/15 rounded-xl p-3 flex items-start space-x-2 text-rose-400 text-xs text-left animate-fadeIn">
          <AlertTriangle className="h-4 w-4 text-rose-400 flex-shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

    </div>
  );
}
