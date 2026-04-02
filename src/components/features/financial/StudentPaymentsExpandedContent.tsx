"use client";

import { useState, useEffect, useCallback } from "react";
import { deletePayment, getStudentFinancialSummary, updatePaymentAndReAllocate } from "@/actions/financialAction";
import { IDebt, IGetStudentSummary, IPayment, IUpdatePaymentAndReAllocate } from "@/types/financialTypes";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";
import { financialKeys } from "@/hooks/feature/financial/financialQueryKeys";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { showToast } from "@/components/ui/showToast";

import DialogUpdateStudentPayment from "./DialogUpdateStudentPayment";
import DialogConfirmDeleteStudentPayment from "./DialogConfirmDeleteStudentPayment";

interface Props {
  student_user_code: string;
}

const formatMontant = (n: number) =>
  new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 0 }).format(n) + " FCFA";

export default function StudentPaymentsExpandedContent({ student_user_code }: Props) {
  const { selectedAcademicYear, getCurrentAcademicYear } = useAcademicYearStore();
  const academicYearCode = selectedAcademicYear ?? getCurrentAcademicYear()?.academic_year_code ?? null;
  const queryClient = useQueryClient();

  const [loading, setLoading] = useState(true);
  const [debts, setDebts] = useState<IDebt[]>([]);
  const [payments, setPayments] = useState<IPayment[]>([]);
  const [editTarget, setEditTarget] = useState<IPayment | null>(null);
  const [confirmDeleteCode, setConfirmDeleteCode] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchPayments = useCallback(async () => {
    if (!academicYearCode) return;
    setLoading(true);
    try {
      const result = await getStudentFinancialSummary(student_user_code, academicYearCode);
      if (result.code === "success") {
        const summary = result.data.body as IGetStudentSummary;
        setDebts(summary.debts ?? []);
        setPayments(summary.paiements ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [student_user_code, academicYearCode]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const invalidateParent = () => {
    void queryClient.invalidateQueries({ queryKey: [...financialKeys.all, "curriculum-summary"] });
  };

  const handleOpenEdit = (payment: IPayment) => {
    setEditTarget(payment);
  };

  const handleSave = async (data: IUpdatePaymentAndReAllocate) => {
    if (!editTarget) return;
    setSaving(true);
    const result = await updatePaymentAndReAllocate(editTarget.payment_code, data);
    setSaving(false);
    if (result.code === "success") {
      showToast({ variant: "success-solid", message: "Paiement mis à jour" });
      setEditTarget(null);
      await fetchPayments();
      invalidateParent();
    } else {
      showToast({ variant: "error-solid", message: result.error ?? "Erreur lors de la mise à jour" });
    }
  };

  const handleDelete = async () => {
    if (!confirmDeleteCode) return;
    setDeleting(true);
    const result = await deletePayment(confirmDeleteCode);
    setDeleting(false);
    if (result.code === "success") {
      showToast({ variant: "success-solid", message: "Paiement supprimé" });
      setConfirmDeleteCode(null);
      await fetchPayments();
      invalidateParent();
    } else {
      showToast({ variant: "error-solid", message: result.error ?? "Erreur lors de la suppression" });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-3 text-sm text-gray-500">
        <Loader2 className="h-4 w-4 animate-spin" />
        Chargement des paiements...
      </div>
    );
  }

  return (
    <>
      <div className="w-full space-y-4">

        {/* ── Tranches (debts) ── */}
        {debts.length > 0 && (
          <div>
            <div className="flex flex-wrap gap-2">
              {debts.map((d) => {
                const reste = d.amount_due - d.amount_paid;
                const isPaid = reste <= 0;
                return (
                  <div
                    key={d.debt_code}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium whitespace-nowrap ${
                      isPaid
                        ? "bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400"
                        : "bg-orange-50 border-orange-200 text-orange-700 dark:bg-orange-900/20 dark:border-orange-800 dark:text-orange-400"
                    }`}
                  >
                    <span className="font-semibold">{d.title}</span>
                    <span className="opacity-60">·</span>
                    <span>{formatMontant(d.amount_due)}</span>
                    {!isPaid && (
                      <>
                        <span className="opacity-60">·</span>
                        <span className="text-orange-600 dark:text-orange-300">reste {formatMontant(reste)}</span>
                      </>
                    )}
                    {/* {d.due_date && (
                      <>
                        <span className="opacity-60">·</span>
                        <span className="opacity-75">{new Date(d.due_date).toLocaleDateString("fr-FR")}</span>
                      </>
                    )} */}
                    {/* <span className={`ml-0.5 w-2 h-2 rounded-full flex-shrink-0 ${isPaid ? "bg-green-500" : "bg-orange-400"}`} /> */}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Versements ── */}
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Versements</p>
          {payments.length === 0 ? (
            <p className="text-sm text-gray-500 italic">Aucun versement enregistré.</p>
          ) : (
            <>
        {/* En-tête desktop */}
        <div className="hidden sm:grid grid-cols-[1fr_1fr_1fr_140px_80px] gap-2 text-xs font-semibold text-gray-500 uppercase pb-1.5 mb-1 border-b border-gray-200 dark:border-gray-700">
          <span>Date</span>
          <span>Référence</span>
          <span>Méthode</span>
          <span className="text-right">Montant</span>
          <span className="text-center">Actions</span>
        </div>

        <div className="space-y-0.5">
          {payments.map((p) => (
            <div
              key={p.payment_code}
              className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_140px_80px] gap-1 sm:gap-2 text-sm py-2 border-b border-gray-100 dark:border-gray-800 last:border-0 items-center"
            >
              <span className="text-gray-700 dark:text-gray-300">
                <span className="sm:hidden text-xs text-gray-400 mr-1">Date :</span>
                {new Date(p.payment_date).toLocaleDateString("fr-FR")}
              </span>
              <span className="font-mono text-xs text-gray-600 dark:text-gray-400">
                <span className="sm:hidden text-xs text-gray-400 mr-1 font-sans">Réf :</span>
                {p.reference || "—"}
              </span>
              <span className="text-gray-600 dark:text-gray-400">
                <span className="sm:hidden text-xs text-gray-400 mr-1">Méthode :</span>
                {p.payment_method || "—"}
              </span>
              <span className="sm:text-right font-semibold text-green-600 dark:text-green-400">
                <span className="sm:hidden text-xs text-gray-400 mr-1 font-normal">Montant :</span>
                {formatMontant(p.amount)}
              </span>
              <span className="flex items-center gap-1 sm:justify-center">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0 text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                  onClick={() => handleOpenEdit(p)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                  onClick={() => setConfirmDeleteCode(p.payment_code)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </span>
            </div>
          ))}
            </div>
            </>
          )}
        </div>

      </div>

      <DialogUpdateStudentPayment
        open={!!editTarget}
        onOpenChange={(o) => {
          if (!o) setEditTarget(null);
        }}
        payment={editTarget}
        saving={saving}
        onSave={handleSave}
      />

      <DialogConfirmDeleteStudentPayment
        open={!!confirmDeleteCode}
        onOpenChange={(o) => {
          if (!o) setConfirmDeleteCode(null);
        }}
        deleting={deleting}
        onConfirm={handleDelete}
      />
    </>
  );
}
