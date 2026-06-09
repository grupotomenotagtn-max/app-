export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  isCompany: boolean; // True for Empresa, False for Pessoal
  description: string;
  date: string; // ISO date string YYYY-MM-DD
  status: 'paid' | 'pending'; // 'pending' represents "Contas a Pagar/Receber"
  dueDate?: string; // Target payment/receipt date
}

export type BusinessNiche = 
  | 'alimentacao' 
  | 'beleza' 
  | 'comercio_roupas' 
  | 'servicos' 
  | 'profissional_liberal' 
  | 'outros';

export interface UserProfile {
  name: string;
  niche: BusinessNiche;
  nicheNameCustom?: string;
  monthlyGoal: number; // monthly target profit
  onboarded: boolean;
}

export interface SmartInterpretationResult {
  transactions: Omit<Transaction, 'id'>[];
  summary: {
    faturamento: number;
    custoMateriaPrima: number;
    proLabore: number;
    aluguelOutros: number;
    lucroLiquido: number;
    saldoEmpresa: number;
    saldoPessoal: number;
  };
}

export interface TrafficLightStatus {
  status: 'green' | 'yellow' | 'red';
  label: string;
  message: string;
}
