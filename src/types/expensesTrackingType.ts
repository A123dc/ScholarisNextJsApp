// MOCKED DATA

// CREATE 
// export type PaymentMethod = "OM" | "MOMO" | "CASH" | "BANK_TRANSFER" | "CHECK";
export type PaymentMethod = "OM";

export interface IExpenseTransaction {
  transaction_label: string;
  quantity: number;
  amount: number;
  currency: "XAF";
  transaction_date: string; 
  payment_method: string;
  status_code: string;
  description?: string;
}

// LIST
export interface IExpense {
  transaction_code: string;
  transaction_label: string;
  quantity: number;
  amount: number;
  currency: "XAF";
  total: number;
  transaction_date: string; 
  payment_method: PaymentMethod;
  status_code: string;
  description?: string;
  created_by_user_code: string;
  updated_by_user_code: string;
  created_at: string;
  updated_at: string;
}
export interface IGetExpense {
  code: string;
  message: string;
  exit: string;
  body: IExpense[];
}

// UPDATE LIST
export interface IUpdateExpense {
  transaction_label: string;
  quantity: number;
  amount: number;
  transaction_date: string; 
  payment_method: string;
  description?: string;
}

// UPDATE STATUS
export interface IUpdateStatus {
  status_code: string;
}
