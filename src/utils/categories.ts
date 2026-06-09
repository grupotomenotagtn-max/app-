import { BusinessNiche } from '../types';

export interface CategorySpec {
  id: string;
  name: string;
  icon: string; // Lucide icon name
  color: string; // Tailwind color class e.g., 'emerald-500' or 'bg-emerald-100 text-emerald-700'
  isCompany: boolean;
}

export const CATEGORIES: CategorySpec[] = [
  // Receitas da Empresa
  { id: 'vendas', name: 'Vendas de Produtos', icon: 'ShoppingBag', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', isCompany: true },
  { id: 'servicos_prestados', name: 'Serviços Prestados', icon: 'Wrench', color: 'bg-teal-50 text-teal-700 border-teal-200', isCompany: true },
  { id: 'receitas_outros', name: 'Outras Entradas (Empresa)', icon: 'PlusCircle', color: 'bg-cyan-50 text-cyan-700 border-cyan-200', isCompany: true },

  // Despesas da Empresa
  { id: 'materia_prima', name: 'Matéria-prima / Estoque', icon: 'Box', color: 'bg-red-50 text-red-700 border-red-200', isCompany: true },
  { id: 'aluguel_ponto', name: 'Aluguel do Ponto', icon: 'Home', color: 'bg-amber-50 text-amber-700 border-amber-200', isCompany: true },
  { id: 'impostos', name: 'DAS-MEI / Impostos', icon: 'FileText', color: 'bg-indigo-50 text-indigo-700 border-indigo-200', isCompany: true },
  { id: 'funcionarios', name: 'Ajudantes / Funcionários', icon: 'Users', color: 'bg-purple-50 text-purple-700 border-purple-200', isCompany: true },
  { id: 'marketing', name: 'Propaganda / Instagram', icon: 'Share2', color: 'bg-blue-50 text-blue-700 border-blue-200', isCompany: true },
  { id: 'contador', name: 'Contador / Tarifa MEI', icon: 'Calculator', color: 'bg-rose-50 text-rose-700 border-rose-200', isCompany: true },
  { id: 'despesas_outros', name: 'Despesas Gerais (Empresa)', icon: 'Settings', color: 'bg-slate-50 text-slate-700 border-slate-200', isCompany: true },

  // Finanças do Dono (Pessoal)
  { id: 'pro_labore', name: 'Pró-labore (Retirada)', icon: 'UserCheck', color: 'bg-sky-50 text-sky-700 border-sky-200', isCompany: true }, // Outflow from Co., registers to personal
  { id: 'gastos_pessoais', name: 'Gastos Pessoais / Família', icon: 'ShoppingBag', color: 'bg-violet-50 text-violet-700 border-violet-200', isCompany: false },
  { id: 'investimentos', name: 'Investimentos Próprios', icon: 'TrendingUp', color: 'bg-emerald-50 text-emerald-800 border-emerald-300', isCompany: false },
  { id: 'entradas_pessoais', name: 'Outras Rendas (Pessoal)', icon: 'Coins', color: 'bg-green-50 text-green-700 border-green-200', isCompany: false }
];

export const NICHE_DETAILS: Record<BusinessNiche, { label: string; description: string; defaultTarget: number; suggestedCategories: string[] }> = {
  alimentacao: {
    label: 'Alimentação & Confeitaria',
    description: 'Bares, restaurantes, venda de marmitas, doces artesanais ou buffet.',
    defaultTarget: 3000,
    suggestedCategories: ['vendas', 'materia_prima', 'aluguel_ponto', 'impostos', 'pro_labore']
  },
  beleza: {
    label: 'Estética & Cabeleireiro',
    description: 'Salões de beleza, manicure, maquiagem, barbearias ou clínicas estéticas.',
    defaultTarget: 2500,
    suggestedCategories: ['servicos_prestados', 'materia_prima', 'aluguel_ponto', 'marketing', 'pro_labore']
  },
  comercio_roupas: {
    label: 'Venda de Roupas & Acessórios',
    description: 'Lojas físicas, e-commerce, revenda de catálogos ou sacoleiros.',
    defaultTarget: 4000,
    suggestedCategories: ['vendas', 'materia_prima', 'marketing', 'impostos', 'pro_labore']
  },
  servicos: {
    label: 'Serviços Gerais & Manutenção',
    description: 'Eletricistas, pedreiros, encanadores, serviços de limpeza ou pequenas reformas.',
    defaultTarget: 2000,
    suggestedCategories: ['servicos_prestados', 'materia_prima', 'despesas_outros', 'pro_labore']
  },
  profissional_liberal: {
    label: 'Profissional Liberal & Freela',
    description: 'Programadores, designers, fotógrafos, consultores ou professores particulares.',
    defaultTarget: 3500,
    suggestedCategories: ['servicos_prestados', 'contador', 'marketing', 'investimentos', 'pro_labore']
  },
  outros: {
    label: 'Outras Atividades',
    description: 'Oficinas, artesanato personalizado, ou qualquer outro formato de micro-negócio.',
    defaultTarget: 2500,
    suggestedCategories: ['vendas', 'servicos_prestados', 'materia_prima', 'impostos', 'pro_labore']
  }
};
