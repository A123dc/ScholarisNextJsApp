'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
import { IExpenseTransaction, IGetExpense, IUpdateExpense, IUpdateStatus } from "@/types/expensesTrackingType";


export async function handleCreateExpenses(expenses: IExpenseTransaction) {
  console.log("-->handleCreateExpenses", expenses);
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.post(
      `${process.env.FINANCIAL_WORKER_ENDPOINT}/api/transactions`,
      { ...expenses },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("-->handleCreateExpenses.result", response.data);

    return {
      code: "success" as const,
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.log("-->handleCreateExpenses.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

export async function handleUpdateExpense(transaction_code: string, expenses: IUpdateExpense) {
  console.log("--> handleUpdateExpense", transaction_code, expenses);
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.put(
      `${process.env.FINANCIAL_WORKER_ENDPOINT}/api/transactions/${transaction_code}`,
      { ...expenses },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("--> handleUpdateExpense.result", response.data);

    return {
      code: "success" as const,
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.error("--> handleUpdateExpense.error", error);
    return actionErrorHandler(error);
  }
}


export async function handleUpdateExpenseStatus(transaction_code: string, status: IUpdateStatus) {
  console.log("--> handleUpdateExpenseStatus", transaction_code, status);
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.put(
      `${process.env.FINANCIAL_WORKER_ENDPOINT}/api/transactions/${transaction_code}/status`,
      { ...status },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("--> handleUpdateExpenseStatus.result", response.data);

    return {
      code: "success" as const,
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.error("--> handleUpdateExpenseStatus.error", error);
    return actionErrorHandler(error);
  }
}

export async function handleDeleteExpense(transaction_code: string) {
  console.log("--> handleDeleteExpense", transaction_code);
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.delete(
      `${process.env.FINANCIAL_WORKER_ENDPOINT}/api/transactions/${transaction_code}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return {
      code: "success" as const,
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.error("--> handleDeleteExpense.error", error);
    return actionErrorHandler(error);
  }
}

export async function handleGetExpenseList(transaction_type_code: string) {
  console.log("--> handleGetExpenseList", transaction_type_code);
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.FINANCIAL_WORKER_ENDPOINT}/api/transactions/${transaction_type_code}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return {
      code: "success" as const,
      error: null,
      data: response.data as IGetExpense,
    };
  } catch (error: unknown) {
    console.error("--> handleGetExpenseList.error", error);
    return actionErrorHandler(error);
  }
}

