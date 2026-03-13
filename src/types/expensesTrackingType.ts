// MOCKED DATA

// CREATE 
export interface ICreateExpense {
  title: string;
  quantity: number;
  unit_price: string;
  Total: string;
  Payment_Method: string;
  Description: string;
  Date: string;
  status: string;
}

// LIST
export interface IExpense {
  expenseCode: string;
  title: string;
  quantity: number;
  unit_price: string;
  Total: string;
  Payment_Method: string;
  Description: string;
  Date: string;
  status: string;
}

// UPDATE LIST
export interface IUpdateExpense {
  title: string;
  quantity: number;
  unit_price: string;
  Total: string;
  Payment_Method: string;
  Description: string;
  Date: string;
}

// GET DETAIL
export interface IGetExpense {
  title: string;
  quantity: number;
  unit_price: string;
  Total: string;
  Payment_Method: string;
  Description: string;
  Date: string;
  status: string;
}
