import React, { useState } from 'react';
import { Transaction } from '../types';
import { 
  Calculator, 
  Trash2, 
  Check, 
  ChevronRight, 
  Play, 
  ShoppingBag, 
  Coins, 
  ArrowRight,
  TrendingUp,
  Plus
} from 'lucide-react';

interface SmartCalculatorProps {
  onSaveSingleTransaction: (transaction: Omit<Transaction, 'id' | 'date'>) => void;
}

export default function SmartCalculator({ onSaveSingleTransaction }: SmartCalculatorProps) {
  const [currentVal, setCurrentVal] = useState('');
  const [sumStack, setSumStack] = useState<number[]>([]);
  const [successMsg, setSuccessMsg] = useState(false);

  const handleAddValue = () => {
    const val = parseFloat(currentVal.replace(',', '.'));
    if (!isNaN(val) && val > 0) {
      setSumStack([...sumStack, val]);
      setCurrentVal('');
    }
  };

  const calculateTotal = () => {
    return sumStack.reduce((a, b) => a + b, 0);
  };

  const handleKeyPress = (num: string) => {
    if (num === ',') {
      if (currentVal.includes(',')) return;
      setCurrentVal(currentVal + ',');
    } else {
      setCurrentVal(currentVal + num);
    }
  };

  const handleBackspace = () => {
    setCurrentVal(currentVal.slice(0, -1));
  };

  const clearAllStax = () => {
    setSumStack([]);
    setCurrentVal('');
  };

  const handleFinalize = () => {
    const totalSum = calculateTotal();
    if (totalSum <= 0) return;

    // Get current day formatted as DD/MM
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    
    onSaveSingleTransaction({
      type: 'income',
      amount: totalSum,
      category: 'vendas',
      isCompany: true,
      description: `Vendas do dia — ${day}/${month}`,
      status: 'paid'
    });

    // Flash success
    setSuccessMsg(true);
    setSumStack([]);
    setCurrentVal('');
    setTimeout(() => {
      setSuccessMsg(false);
    }, 4000);
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 font-sans max-w-md mx-auto">
      
      {/* Visual Header Ribbon */}
      <div className="flex justify-between items-center bg-teal-500/10 border border-teal-500/15 p-3 rounded-xl">
        <div className="flex items-center space-x-2">
          <Calculator className="h-[18px] w-[18px] text-teal-400" />
          <div>
            <h4 className="text-xs font-bold text-slate-100 uppercase tracking-wide">Modo Calculadora de Caixa</h4>
            <p className="text-[10px] text-slate-400">Excelente para eventos, feiras ou vendas rápidas.</p>
          </div>
        </div>
        <span className="text-[9px] font-mono font-black text-teal-400 bg-teal-500/10 tracking-widest uppercase border border-teal-500/20 px-2 py-0.5 rounded-full">MEI ACTIVO</span>
      </div>

      {/* Dynamic Sum Tape (Fita de Caixa) */}
      <div className="bg-slate-900 border border-slate-850 rounded-xl p-4 min-h-[90px] flex flex-col justify-between relative overflow-hidden">
        <div className="absolute top-1 right-2 text-[9px] font-mono text-slate-600 uppercase">Fita de Registros</div>
        
        {/* Sum Tape entries */}
        <div className="flex flex-wrap gap-2 text-slate-400 text-xs py-1 max-h-[80px] overflow-y-auto">
          {sumStack.length === 0 ? (
            <span className="text-slate-500 italic">Nenhum valor somado ainda...</span>
          ) : (
            sumStack.map((val, idx) => (
              <span key={idx} className="bg-slate-950 border border-slate-800 text-slate-300 py-1 px-2.5 rounded-lg font-mono">
                R$ {val.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                {idx < sumStack.length - 1 && <span className="ml-1 text-slate-600">+</span>}
              </span>
            ))
          )}
        </div>

        {/* Live Input & Total Tape Indicator */}
        <div className="border-t border-slate-800/80 pt-3 flex justify-between items-end">
          <div>
            <span className="text-[9px] font-mono text-slate-500 block uppercase">TOTAL SOMA</span>
            <span className="text-2xl font-black font-display text-emerald-400">
              R$ {calculateTotal().toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <div className="text-right">
            <span className="text-[9px] font-mono text-slate-500 block uppercase">VALOR ENTRADA</span>
            <span className="text-lg font-bold font-mono text-slate-300">
              {currentVal ? `+ R$ ${currentVal}` : 'R$ 0,00'}
            </span>
          </div>
        </div>
      </div>

      {/* Display Success Indicator */}
      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 text-emerald-400 text-center text-xs font-medium animate-pulse">
          ✓ Caixa finalizado e salvo no fluxo RUMO como uma única transação de vendas!
        </div>
      )}

      {/* Pad Layout specific for Quick Counting */}
      <div className="grid grid-cols-4 gap-2">
        {/* Buttons columns */}
        <div className="col-span-3 grid grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', ','].map((num) => (
            <button
              key={num}
              onClick={() => handleKeyPress(num)}
              className="py-3 bg-slate-950 border border-slate-850 hover:bg-slate-900 rounded-xl text-slate-100 font-bold active:scale-95 transition"
            >
              {num}
            </button>
          ))}
          <button
            onClick={handleBackspace}
            className="py-3 bg-slate-950 border border-slate-850 text-slate-400 font-mono rounded-xl hover:bg-slate-900 active:scale-95 transition"
          >
            ←
          </button>
        </div>

        {/* Special Operator panel */}
        <div className="col-span-1 flex flex-col gap-2">
          <button
            onClick={clearAllStax}
            title="Limpar calculadora"
            className="flex-1 py-2 bg-slate-950 border border-slate-850 hover:bg-rose-500/10 text-rose-400 text-xs font-bold rounded-xl active:scale-95 transition"
          >
            Limpar
          </button>
          
          <button
            onClick={handleAddValue}
            disabled={!currentVal}
            className="flex-1 py-4 bg-teal-500/10 border border-teal-500/20 hover:bg-teal-500/20 disabled:opacity-40 disabled:cursor-not-allowed text-teal-400 font-bold rounded-xl active:scale-95 transition flex flex-col items-center justify-center space-y-1"
          >
            <Plus className="h-4 w-4" />
            <span className="text-[10px]">Somar</span>
          </button>
        </div>
      </div>

      {/* Trigger compiling sales into a unique batch entry */}
      <button
        onClick={handleFinalize}
        disabled={calculateTotal() <= 0}
        className={`w-full py-3.5 rounded-xl font-bold font-display text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition ${
          calculateTotal() <= 0 
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
            : 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/10'
        }`}
      >
        <Check className="h-4 w-4" />
        <span>Gravar Vendas do Dia (R$ {calculateTotal().toLocaleString('pt-BR', { maximumFractionDigits: 0 })})</span>
      </button>

    </div>
  );
}
