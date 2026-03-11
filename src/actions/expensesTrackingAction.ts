'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
import { ICreateExpense, IGetExpense, IUpdateExpense } from "@/types/expensesTrackingType";


export async function handleCreateExpenses(expenses: ICreateExpense) {
  console.log("-->handleCreateExpenses", expenses);
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.post(
      `${process.env.GRADE_WORKER_ENDPOINT}/api/...`,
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

export async function handleUpdateExpense(id: string, expenses: IUpdateExpense) {
  console.log("--> handleUpdateExpense", id, expenses);
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.put(
      `${process.env.GRADE_WORKER_ENDPOINT}/api/expenses/${id}`,
      { ...expenses },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("--> handleUpdateExpense.result", response.data);

    // Refresh the table data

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

export async function handleDeleteExpense(id: string) {
  console.log("--> handleDeleteExpense", id);
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.delete(
      `${process.env.GRADE_WORKER_ENDPOINT}/api/expenses/${id}`,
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

export async function handleGetExpenseDetails(id: string) {
  console.log("--> handleGetExpenseDetails", id);
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.GRADE_WORKER_ENDPOINT}/api/expenses/${id}`,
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
    console.error("--> handleGetExpenseDetails.error", error);
    return actionErrorHandler(error);
  }
}

