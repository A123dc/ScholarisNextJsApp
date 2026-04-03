import { useState, useEffect, useCallback } from "react";
import { showToast } from "@/components/ui/showToast";
import { IExpense, IGetExpense } from "@/types/expensesTrackingType";
import { handleGetExpenseList } from "@/actions/expensesTrackingAction";

export function useExpensesList(transaction_type_code: string) {
  const [expenses, setExpenses] = useState<IExpense[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchExpensesList = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await handleGetExpenseList(transaction_type_code);
      console.log("result", result);

      if (result.code === "success") {

        const data = result.data as IGetExpense;
        setExpenses(data.body || []);
      } else {
        const errorMessage = result.error || "Impossible de charger les transactions";
        setError(errorMessage);

        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: errorMessage,
          position: "top-center",
        });
      }
    } catch (err) {
      console.log("error", err);
      const msg = "Une erreur inattendue est survenue";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [transaction_type_code]); 

  useEffect(() => {
    fetchExpensesList();
  }, [fetchExpensesList]);

  return {
    expenses,
    isLoading,
    error,
    refresh: fetchExpensesList,
  };
}