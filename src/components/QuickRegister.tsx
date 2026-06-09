import React, { useState, useEffect } from 'react';
import { Transaction, UserProfile, BusinessNiche } from '../types';
import { CATEGORIES, NICHE_DETAILS, CategorySpec } from '../utils/categories';
import { 
  Plus, 
  Minus, 
  Tag, 
  Calendar, 
  Check, 
  AlertCircle, 
  Sparkles, 
  HelpCircle, 
  ArrowLeftRight,
  Calculator,
  ChevronDown,
  Info
} from 'lucide-react';

interface QuickRegisterProps {
  profile: UserProfile;
  onSave: (transaction: Omit<Transaction, 'id' | 'date'> & { date?: string }) => void;
}

export default function QuickRegister({ profile, onSave }: QuickRegisterProps) {
  // Input states
  const [amountStr, setAmountStr] = useState('0');
  const [isIncome, setIsIncome] = useState(true); // ENTRADA (true) vs SAÍDA (false)
  const [isCompany, setIsCompany] = useState(true); // EMPRESA (true) vs PESSOAL (false)
  
  // Custom smart suggestion categorization
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'paid' | 'pending'>('paid'); // Já pagou ou Vai pagar?
  const [dueDateStr, setDueDateStr] = useState(() => new Date().toISOString().split('T')[0]);
  
  // Modal toggle for choosing from secondary categories (more than 8, or "mais")
  const [showAllCategories, setShowAllCategories] = useState(false);

  // Parse numerical amount
  const getParsedAmount = (): number => {
    const cleanStr = amountStr.replace(',', '.');
    const parsed = parseFloat(cleanStr);
    return isNaN(parsed) ? 0 : parsed;
  };

  // Keyboard helper clickers
  const handleKeyPress = (char: string) => {
    if (char === 'C') {
      setAmountStr('0');
      return;
    }
    
    if (char === '⌫') {
      if (amountStr.length <= 1) {
        setAmountStr('0');
      } else {
        setAmountStr(amountStr.slice(0, -1));
      }
      return;
    }

    if (char === ',') {
      if (amountStr.includes(',')) return;
      setAmountStr(amountStr + ',');
      return;
    }

    // Standard number input
    if (amountStr === '0') {
      setAmountStr(char);
    } else {
      // Precision limit to 2 decimal places to prevent user entry clutter
      if (amountStr.includes(',')) {
        const [, decimals] = amountStr.split(',');
        if (decimals && decimals.length >= 2) return;
      }
      setAmountStr(amountStr + char);
    }
  };

  // SMART COMPONENT LEARN MECHANISM: Learn from time and value size
  // Ex: High value in morning/daytime = suggest "vendas". If Expense is personal, suggest "gastos_pessoais".
  useEffect(() => {
    const currentHour = new Date().getHours();
    const currentVal = getParsedAmount();

    // Reset categories depending on Empresa/Pessoal context
    if (isCompany) {
      if (isIncome) {
        // High value in morning = suggest 'vendas'
        if (currentVal >= 100 && currentHour < 15) {
          setSelectedCategoryId('vendas');
        } else {
          // Check from niche defaults
          const nicheSuggestions = NICHE_DETAILS[profile.niche].suggestedCategories;
          const incomeSugg = CATEGORIES.find(c => c.isCompany && c.isCompany === true && c.id !== 'pro_labore' && nicheSuggestions.includes(c.id));
          setSelectedCategoryId(incomeSugg?.id || 'vendas');
        }
      } else {
        // Expenses default suggests product items or space cost
        if (currentVal >= 500) {
          setSelectedCategoryId('aluguel_ponto');
        } else {
          setSelectedCategoryId('materia_prima');
        }
      }
    } else {
      // Personal matches
      if (isIncome) {
        setSelectedCategoryId('entradas_pessoais');
      } else {
        setSelectedCategoryId('gastos_pessoais');
      }
    }
  }, [isIncome, isCompany, amountStr]);

  // Handle Form submitting
  const handleSaveTx = () => {
    const numVal = getParsedAmount();
    if (numVal <= 0) return;

    onSave({
      type: isIncome ? 'income' : 'expense',
      amount: numVal,
      category: selectedCategoryId,
      isCompany,
      description: description.trim(),
      status,
      dueDate: status === 'pending' ? dueDateStr : undefined
    });

    // Reset states beautifully
    setAmountStr('0');
    setDescription('');
    setStatus('paid');
  };

  // Grouping categories to respect limits: maximum 8 buttons visible, rest in a secondary drawer/modal ("Mais / Outros")
  const filteredCompanyCategories = CATEGORIES.filter(c => c.isCompany === isCompany && (isIncome ? c.id === 'vendas' || c.id === 'servicos_prestados' || c.id === 'receitas_outros' : c.id !== 'vendas' && c.id !== 'servicos_prestados' && c.id !== 'receitas_outros'));
  const filteredPersonalCategories = CATEGORIES.filter(c => c.isCompany === isCompany && (isIncome ? c.id === 'entradas_pessoais' : c.id === 'gastos_pessoais' || c.id === 'investimentos'));

  const visibleCategories = [...filteredCompanyCategories, ...filteredPersonalCategories].slice(0, 7);
  const remainingCategories = [...filteredCompanyCategories, ...filteredPersonalCategories].slice(7);

  const selectedCategoryObj = CATEGORIES.find(c => c.id === selectedCategoryId);

  return (
    <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 shadow-xl space-y-5 font-sans relative">
      
      {/* HEADER TABS & HELP TIPS */}
      <div className="flex justify-between items-center bg-slate-900/60 p-1.5 rounded-lg border border-slate-800/80">
        <span className="text-xs font-mono font-bold text-slate-400 pl-2 uppercase tracking-wide flex items-center">
          <Calculator className="h-[14px] w-[14px] mr-1.5 text-teal-400" />
          Teclado Rápido
        </span>
        <div className="flex items-center space-x-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Modo Manual</span>
        </div>
      </div>

      {/* R$ INPUT DISPLAY BAR */}
      <div className="flex flex-col space-y-1.5">
        <div className="flex justify-between items-center text-xs font-mono text-slate-500 uppercase">
          <span>VALOR DA TRANSAÇÃO</span>
          <span className="text-slate-400">{isIncome ? 'RECEBIMENTO (+)' : 'DESPESA / DESEMBOLSO (-)'}</span>
        </div>
        <div className={`w-full bg-slate-900 border font-mono rounded-xl p-4 flex items-center justify-between shadow-inner ${
          isIncome ? 'border-emerald-500/20 text-emerald-400' : 'border-red-500/20 text-red-400'
        }`}>
          <span className="text-xl font-bold font-display opacity-80">R$</span>
          <span className="text-4xl font-black tracking-tight text-right flex-1 truncate">
            {amountStr.toLocaleString()}
          </span>
        </div>
      </div>

      {/* INTEGRATED TOGGLES */}
      <div className="grid grid-cols-2 gap-3.5">
        
        {/* Toggle 1: ENTRADA / SAÍDA */}
        <div className="flex flex-col space-y-1.5">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">TIPO DE ENTRADA</span>
          <div className="grid grid-cols-2 bg-slate-900 border border-slate-850 p-1 rounded-xl">
            <button
              onClick={() => setIsIncome(true)}
              className={`py-2 text-xs font-bold rounded-lg transition-all duration-200 ${
                isIncome 
                  ? 'bg-emerald-500/25 text-emerald-400 border border-emerald-500/10 shadow-sm' 
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              ENTRADA
            </button>
            <button
              onClick={() => setIsIncome(false)}
              className={`py-2 text-xs font-bold rounded-lg transition-all duration-200 ${
                !isIncome 
                  ? 'bg-red-500/25 text-red-400 border border-red-500/10 shadow-sm' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              SAÍDA
            </button>
          </div>
        </div>

        {/* Toggle 2: EMPRESA vs PESSOAL (Binário Obrigatório) */}
        <div className="flex flex-col space-y-1.5">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">PERTENCE A QUEM?</span>
          <div className="grid grid-cols-2 bg-slate-900 border border-slate-850 p-1 rounded-xl">
            <button
              onClick={() => setIsCompany(true)}
              className={`py-2 text-xs font-bold rounded-lg transition-all duration-200 ${
                isCompany 
                  ? 'bg-teal-500/25 text-teal-400 border border-teal-500/10 shadow-sm' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              EMPRESA
            </button>
            <button
              onClick={() => setIsCompany(false)}
              className={`py-2 text-xs font-bold rounded-lg transition-all duration-200 ${
                !isCompany 
                  ? 'bg-violet-500/25 text-violet-400 border border-violet-500/10 shadow-sm' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              PESSOAL
            </button>
          </div>
        </div>

      </div>

      {/* INTUITIVE WARNING ACCORDING TO TOGGLE COMBOS */}
      <div className="text-[11px] text-slate-400 flex items-start space-x-2 bg-slate-900/40 p-2.5 rounded-xl border border-slate-850">
        <Info className="h-4 w-4 text-slate-500 flex-shrink-0 mt-0.5" />
        <div>
          {isCompany ? (
            isIncome 
              ? <p>Soma direta no <strong className="text-teal-400">Caixa CNPJ</strong>. Representa o faturamento do negócio.</p>
              : <p>Afeta a margem operacional da sua <strong className="text-teal-400">Empresa</strong>. Registre custos de matérias, taxas ou impostos.</p>
          ) : (
            isIncome 
              ? <p>Injeta crédito no seu <strong className="text-violet-400">Bolso Pessoal</strong>. Geralmente proveniente de pró-labore.</p>
              : <p>Gasto individual do dono. <strong className="text-violet-400">Não afeta</strong> o caixa do CNPJ nem a margem financeira do negócio!</p>
          )}
        </div>
      </div>

      {/* MAIN CATEGORIES SHORTCUTS GRID */}
      <div>
        <div className="flex justify-between items-center text-xs font-mono text-slate-500 uppercase mb-2">
          <span>CATEGORIAS DISPONÍVEIS</span>
          {isCompany && (
            <span className="text-xs text-indigo-400 flex items-center font-sans tracking-normal font-medium">
              <Sparkles className="h-3 w-3 mr-1" />
              Sugerido para {NICHE_DETAILS[profile.niche].label}
            </span>
          )}
        </div>

        <div className="grid grid-cols-4 gap-2">
          {visibleCategories.map((cat) => {
            const isSelected = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`py-2 px-1 text-center rounded-xl border transition-all duration-250 flex flex-col items-center space-y-1 ${
                  isSelected 
                    ? 'bg-slate-900 border-teal-500 text-teal-400 ring-2 ring-teal-500/10 scale-102' 
                    : 'bg-slate-950 border-slate-850 hover:bg-slate-900/60 hover:border-slate-800 text-slate-300'
                }`}
              >
                <Tag className={`h-4 w-4 ${isSelected ? 'text-teal-400' : 'text-slate-400'}`} />
                <span className="text-[9px] font-medium leading-tight truncate w-full">{cat.name.split(' ')[0]}</span>
              </button>
            );
          })}

          {/* MORE / MAIS SELECTOR */}
          <button
            onClick={() => setShowAllCategories(!showAllCategories)}
            className={`py-2 px-1 text-center rounded-xl border transition-all duration-200 flex flex-col items-center justify-center space-y-1 ${
              showAllCategories 
                ? 'bg-slate-900 border-indigo-500 text-indigo-400' 
                : 'bg-slate-950 border-slate-850 hover:bg-slate-900 text-slate-400'
            }`}
          >
            <ChevronDown className="h-4 w-4" />
            <span className="text-[9px] font-medium">Mais</span>
          </button>
        </div>

        {/* EXPANSIVE DRAWER OF OTHER CUSTOM CATEGORIES */}
        {showAllCategories && (
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 mt-3 space-y-2.5 animate-fadeIn">
            <p className="text-[10px] font-mono text-slate-400 tracking-wider uppercase">Todas as Categorias para este Perfil:</p>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.filter(c => c.isCompany === isCompany).map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategoryId(cat.id);
                    setShowAllCategories(false);
                  }}
                  className={`py-2 px-3 rounded-lg border text-xs text-left font-medium transition duration-150 flex items-center space-x-2 ${
                    selectedCategoryId === cat.id 
                      ? 'bg-slate-900 border-teal-500 text-teal-400' 
                      : 'bg-slate-950 border-slate-850 text-slate-300 hover:bg-slate-900'
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-teal-400" />
                  <span className="truncate">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* DESCRIPTION INPUT FIELD */}
      <div className="space-y-1.5">
        <label className="text-xs font-mono text-slate-500 uppercase block">DESCRIÇÃO RÁPIDA (OPCIONAL)</label>
        <input
          type="text"
          maxLength={50}
          placeholder="Ex: Venda boleto ou bolo de cenoura"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-teal-500/50"
        />
      </div>

      {/* CONTAS A PAGAR E RECEBER SELECTOR Toggle: "Já pagou ou vai pagar?" */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 bg-slate-950 p-2.5 border border-slate-850 rounded-xl">
        <div className="flex flex-col space-y-1.5">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">SITUAÇÃO DO REGISTRO</span>
          <div className="grid grid-cols-2 bg-slate-900 border border-slate-850 p-0.5 rounded-lg">
            <button
              onClick={() => setStatus('paid')}
              className={`py-1.5 text-[11px] font-bold rounded-md transition-all duration-200 ${
                status === 'paid'
                  ? 'bg-teal-500/20 text-teal-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              FATO (PAGO)
            </button>
            <button
              onClick={() => setStatus('pending')}
              className={`py-1.5 text-[11px] font-bold rounded-md transition-all duration-200 ${
                status === 'pending'
                  ? 'bg-indigo-500/20 text-indigo-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              AGENDADO
            </button>
          </div>
        </div>

        {/* If status is pending, show the calendar picker */}
        {status === 'pending' && (
          <div className="flex flex-col space-y-1.5 leading-tight">
            <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">VENCIMENTO / LEMBRETE</label>
            <div className="relative">
              <input
                type="date"
                value={dueDateStr}
                onChange={(e) => setDueDateStr(e.target.value)}
                className="w-full bg-slate-900 border border-slate-850 text-xs px-3.5 py-1.5 rounded-lg text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
              />
            </div>
          </div>
        )}
      </div>

      {/* THE INTEGRATED NUMERICAL PHYSICAL KEYPAD COLUMN */}
      <div className="bg-slate-900/40 p-3 rounded-2xl border border-slate-850/80">
        <div className="grid grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', ','].map((key) => (
            <button
              key={key}
              onClick={() => handleKeyPress(key)}
              className={`py-3.5 rounded-xl border border-slate-850 text-slate-100 font-bold active:scale-95 transition-all duration-100 ${
                key === 'C' 
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/25' 
                  : key === ',' 
                    ? 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                    : 'bg-slate-950 text-slate-200 hover:bg-slate-850/60'
              }`}
            >
              {key}
            </button>
          ))}
        </div>
        
        {/* Helper keys panel */}
        <div className="flex space-x-2 mt-2">
          <button
            onClick={() => handleKeyPress('⌫')}
            className="flex-1 py-2 rounded-xl bg-slate-950 border border-slate-850 hover:bg-slate-850/50 text-slate-400 text-xs font-mono font-bold flex items-center justify-center space-x-1.5 active:scale-95"
          >
            <span>Apagar</span>
            <span>⌫</span>
          </button>
          <button
            onClick={() => setAmountStr('0')}
            className="flex-1 py-2 rounded-xl bg-slate-950 border border-slate-850 hover:bg-slate-850/50 text-slate-400 text-xs font-mono font-bold active:scale-95 text-center"
          >
            Apagar Tudo
          </button>
        </div>
      </div>

      {/* CENTRAL HUGE SAVE BUTTON & VALUE TRIGGER LIMITS */}
      <button
        onClick={handleSaveTx}
        disabled={getParsedAmount() <= 0 || !selectedCategoryId}
        className={`w-full py-4 text-white font-bold rounded-2xl shadow-lg transition-all duration-200 uppercase tracking-widest text-sm flex items-center justify-center space-x-2 ${
          getParsedAmount() <= 0 || !selectedCategoryId
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-755'
            : isIncome 
              ? 'bg-emerald-500 hover:bg-emerald-400 shadow-emerald-500/10 hover:shadow-emerald-500/20 active:scale-98' 
              : 'bg-red-500 hover:bg-red-400 shadow-red-500/10 hover:shadow-red-500/20 active:scale-98'
        }`}
      >
        <Check className="h-5 w-5 mr-1 text-white" />
        <span>Salvar Transação</span>
      </button>

    </div>
  );
}
