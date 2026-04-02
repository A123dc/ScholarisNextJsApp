"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Calendar, DollarSign, FileText, Loader2, Wallet } from "lucide-react";

import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Combobox } from "@/components/ui/Combobox";
import { PAYMENT_METHODS } from "@/constant";
import type { IPayment, IUpdatePaymentAndReAllocate } from "@/types/financialTypes";

interface DialogUpdateStudentPaymentProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payment: IPayment | null;
  saving: boolean;
  onSave: (data: IUpdatePaymentAndReAllocate) => Promise<void> | void;
}

export default function DialogUpdateStudentPayment({
  open,
  onOpenChange,
  payment,
  saving,
  onSave,
}: DialogUpdateStudentPaymentProps) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { isSubmitting },
  } = useForm<IUpdatePaymentAndReAllocate>();

  const paymentMethodOptions = PAYMENT_METHODS.map((m) => ({ value: m.value, label: m.label }));

  const handleOpenChange = (next: boolean) => {
    // Evite de fermer pendant l'enregistrement (pattern app).
    if (!saving && !isSubmitting) onOpenChange(next);
  };

  useEffect(() => {
    if (open && payment) {
      reset({
        amount: payment.amount,
        payment_date: payment.payment_date ? payment.payment_date.split("T")[0] : "",
        reference: payment.reference,
        payment_method: payment.payment_method,
      });
      return;
    }

    // Reset to avoid keeping stale values when reopening for another payment.
    reset();
  }, [open, payment, reset]);

  const handleSubmitForm = async (data: IUpdatePaymentAndReAllocate) => {
    await onSave(data);
  };

  const FORM_ID = "student-payment-update-form";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900">
            Modifier le paiement
          </DialogTitle>
        </DialogHeader>

        <div className="p-6 space-y-6 max-h-[calc(95vh-180px)] overflow-y-auto">
          <form id={FORM_ID} onSubmit={handleSubmit(handleSubmitForm)} className="space-y-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                Montant (FCFA)
              </Label>
              <Input type="number" min={0} {...register("amount", { valueAsNumber: true })} disabled={saving} />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Date de paiement
              </Label>
              <Input type="date" {...register("payment_date")} disabled={saving} />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Référence
              </Label>
              <Input {...register("reference")} disabled={saving} />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Wallet className="w-4 h-4" />
                Mode de paiement
              </Label>
              <Controller
                name="payment_method"
                control={control}
                render={({ field }) => (
                  <Combobox
                    options={paymentMethodOptions}
                    value={field.value ?? null}
                    onChange={(value) => field.onChange(value)}
                    placeholder="Sélectionner..."
                    disabled={saving}
                  />
                )}
              />
            </div>
          </form>
        </div>

        <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
          <div className="flex items-center space-x-3 justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                reset();
              }}
              disabled={saving || isSubmitting}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              form={FORM_ID}
              disabled={saving || isSubmitting}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
            >
              {saving || isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Enregistrement...
                </>
              ) : (
                "Enregistrer"
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

