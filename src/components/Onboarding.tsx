import React, { useState } from 'react';
import { UserProfile, BusinessNiche } from '../types';
import { NICHE_DETAILS } from '../utils/categories';
import { 
  User, 
  Target, 
  Award, 
  Coffee, 
  Scissors, 
  ShoppingBag, 
  Wrench, 
  Briefcase, 
  HelpCircle, 
  ChevronRight, 
  Sparkles, 
  TrendingUp,
  PiggyBank
} from 'lucide-react';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

const NicheIcons: Record<BusinessNiche, React.ComponentType<any>> = {
  alimentacao: Coffee,
  beleza: Scissors,
  comercio_roupas: ShoppingBag,
  servicos: Wrench,
  profissional_liberal: Briefcase,
  outros: HelpCircle,
};

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [niche, setNiche] = useState<BusinessNiche>('servicos');
  const [goal, setGoal] = useState<number>(2000);

  const handleNextStep = () => {
    if (step === 1 && !name.trim()) return;
    if (step === 2) {
      // Suggest default goal based on niche
      setGoal(NICHE_DETAILS[niche].defaultTarget);
    }
    setStep(step + 1);
  };

  const handleComplete = () => {
    onComplete({
      name: name.trim(),
      niche,
      monthlyGoal: goal,
      onboarded: true
    });
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 selection:bg-teal-500 selection:text-white font-sans">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(20,184,166,0.08),transparent_50%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(99,102,241,0.08),transparent_50%)] pointer-events-none" />
      
      <div className="w-full max-w-lg bg-slate-950/80 backdrop-blur-md rounded-2xl border border-slate-800 shadow-2xl p-6 md:p-8 relative overflow-hidden transition-all duration-300">
        
        {/* Progress Bar */}
        <div className="flex items-center space-x-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex-1 h-1.5 rounded-full relative overflow-hidden bg-slate-800">
              <div 
                className={`absolute top-0 left-0 h-full bg-gradient-to-r from-teal-400 to-indigo-500 transition-all duration-500 rounded-full ${
                  s <= step ? 'w-full' : 'w-0'
                }`}
              />
            </div>
          ))}
        </div>

        {/* Header Branding */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-teal-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-teal-500/10">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="font-display font-bold text-2xl bg-gradient-to-r from-teal-400 via-emerald-400 to-indigo-400 bg-clip-text text-transparent">
              RUMO
            </span>
            <span className="text-xs block text-slate-400 tracking-wider font-mono">FINANÇAS INTELIGENTES MEI</span>
          </div>
        </div>

        {/* STEP 1: Introduce Name */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-display font-semibold text-slate-100 mb-2">
                Olá! Qual o seu nome?
              </h2>
              <p className="text-sm text-slate-400">
                Vamos personalizar a sua caminhada financeira de acordo com o seu perfil.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-400 block uppercase tracking-wider">
                Seu Nome Completo ou Apelido de Negócios
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <User className="h-5 w-5" />
                </div>
                <input
                  type="text"
                  placeholder="Ex: Maria da Costura"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleNextStep(); }}
                  className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 text-base"
                  required
                />
              </div>
            </div>

            <button
              onClick={handleNextStep}
              disabled={!name.trim()}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-xl transition duration-200 flex items-center justify-center space-x-2 shadow-lg shadow-teal-500/20"
            >
              <span>Avançar</span>
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* STEP 2: Choose Business Type */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-display font-semibold text-slate-100 mb-1">
                Qual o seu ramo de atuação?
              </h2>
              <p className="text-sm text-slate-400 mb-4">
                Isso nos ajuda a configurar suas categorias essenciais automaticamente.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 max-h-[300px] overflow-y-auto pr-1">
              {Object.entries(NICHE_DETAILS).map(([id, info]) => {
                const Icon = NicheIcons[id as BusinessNiche];
                const isSelected = niche === id;
                return (
                  <button
                    key={id}
                    onClick={() => setNiche(id as BusinessNiche)}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-start space-x-4 ${
                      isSelected 
                        ? 'bg-slate-900 border-teal-500 ring-1 ring-teal-500/30' 
                        : 'bg-slate-950 border-slate-800 hover:bg-slate-900 hover:border-slate-700'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${isSelected ? 'bg-teal-500/20 text-teal-400' : 'bg-slate-800 text-slate-400'}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-slate-200 font-medium text-sm">{info.label}</h4>
                      <p className="text-slate-400 text-xs mt-0.5">{info.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex space-x-3 mt-4">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 border border-slate-800 hover:bg-slate-900 text-slate-300 font-medium rounded-xl transition duration-200"
              >
                Voltar
              </button>
              <button
                onClick={handleNextStep}
                className="flex-1 py-3 bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white font-medium rounded-xl transition duration-200 flex items-center justify-center space-x-2"
              >
                <span>Avançar</span>
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Define Goal */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <Target className="h-5 w-5 text-indigo-400" />
                <h2 className="text-2xl font-display font-semibold text-slate-100">
                  Sua meta de lucro mensal
                </h2>
              </div>
              <p className="text-sm text-slate-400">
                Quanto sobrou livre no caixa do seu negócio para investir ou retirar no mês.
              </p>
            </div>

            {/* Simulated Target info */}
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                  Valor sugerido para {NICHE_DETAILS[niche].label}:
                </span>
                <span className="text-teal-400 font-display font-bold text-lg">
                  R$ {NICHE_DETAILS[niche].defaultTarget.toLocaleString('pt-BR')}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Baseado em faturamentos típicos deste ramo para garantir a sustentabilidade do negócio.
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-xs font-mono text-slate-400 tracking-wider">
                <span>DEFINIR PERSONALIZADO:</span>
                <span className="text-slate-100 font-bold">R$ {goal.toLocaleString('pt-BR')}</span>
              </div>
              <input
                type="range"
                min="500"
                max="15000"
                step="250"
                value={goal}
                onChange={(e) => setGoal(Number(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-teal-400 focus:outline-none"
              />
              <div className="flex justify-between text-xs font-mono text-slate-500">
                <span>R$ 500</span>
                <span>R$ 7.500</span>
                <span>R$ 15.000+</span>
              </div>
            </div>

            {/* Finalize button */}
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setStep(2)}
                className="flex-1 py-3 border border-slate-800 hover:bg-slate-900 text-slate-300 font-medium rounded-xl transition duration-200"
              >
                Voltar
              </button>
              <button
                onClick={handleComplete}
                className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-medium rounded-xl transition duration-200 flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/20"
              >
                <Sparkles className="h-5 w-5 text-emerald-100 animate-pulse" />
                <span>Começar no RUMO</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
