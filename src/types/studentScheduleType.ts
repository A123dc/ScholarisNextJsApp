// Financial Tab

export interface IDebt {
  debt_code: string;
  enrollment_code: string;
  installment_code: string;
  amount_due: number;
  amount_paid: number;
  due_date: string;
  paid_date: string | null;
  status_code: string; // Added based on logic
  fee_code: string;
  type_code: string;
  title: string;
  amount: number;
  currency: string;
}

export interface IPayment {
  payment_code: string;
  student_user_code: string;
  amount: number;
  payment_date: string;
  reference: string;
  payment_method: string; 
  recorded_by_user_code: string;
  created_at: string;
  available_credit: number;
}

export interface IFinancialSummaryBody {
  total_due: number;
  total_paid: number;
  remaining_balance: number;
  available_credit: number;
  debts: IDebt[];
  paiements: IPayment[]; // Keep the naming from your API (French)
}

export interface IFinancialSummaryResponse {
  code: string;
  error_code: string;
  message: string;
  exit: string;
  body: IFinancialSummaryBody;
}


// Weekly Time Table tab
