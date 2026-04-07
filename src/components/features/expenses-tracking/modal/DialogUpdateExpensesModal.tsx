"use client";

import { useForm, Controller } from "react-hook-form";
import { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input as SInput } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Save } from "lucide-react";
import { IUpdateExpense } from "@/types/expensesTrackingType";
import { DatePicker } from "@/components/DatePicker";
import { PAYMENT_METHODS } from "@/constant";

interface DialogUpdateExpensesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (data: IUpdateExpense) => Promise<boolean>;
  defaultValues: IUpdateExpense;
}

export function DialogUpdateExpensesModal({
  open,
  onOpenChange,
  onUpdate,
  defaultValues,
}: DialogUpdateExpensesModalProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<IUpdateExpense>({
    defaultValues: defaultValues,
  });

  // Sync form when modal opens or selection changes
  useEffect(() => {
    if (open && defaultValues) {
      reset(defaultValues);
    }
  }, [open, defaultValues, reset]);

  const onSubmit = async (data: IUpdateExpense) => {
    const isSuccess = await onUpdate(data);
    if (isSuccess) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900 flex items-center gap-2">
            Modifier la dépense
          </DialogTitle>
          <DialogDescription className="text-left text-sm text-slate-500 mt-1">
            Mettez à jour les informations de la transaction ci-dessous.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
          <form id="update-expense-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <fieldset
              disabled={isSubmitting}
              className="space-y-4 transition-opacity duration-200 data-[disabled=true]:opacity-60"
              data-disabled={isSubmitting}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                {/* Transaction Label */}
                <div className="space-y-1 md:col-span-2">
                  <Label htmlFor="transaction_label">Libellé <span className="text-red-500">*</span></Label>
                  <SInput
                    id="transaction_label"
                    {...register("transaction_label", { required: "Le libellé est requis" })}
                    placeholder="Ex: Achat fournitures"
                    className={errors.transaction_label ? "border-red-500" : ""}
                  />
                  {errors.transaction_label && <p className="text-red-500 text-sm">{errors.transaction_label.message}</p>}
                </div>

                {/* Transaction Date */}
                <div className="space-y-1">
                  <Controller
                    name="transaction_date"
                    control={control}
                    rules={{ required: "La date est requise" }}
                    render={({ field }) => (
                      <DatePicker
                        label="Date"
                        selected={field.value ? new Date(field.value) : undefined}
                        onChange={(date) => field.onChange(date?.toISOString().split('T')[0])}
                        disabled={isSubmitting}
                      />
                    )}
                  />
                  {errors.transaction_date && <p className="text-red-500 text-sm px-1">{errors.transaction_date.message}</p>}
                </div>

                     {/* Payment Method */}
                <div className="space-y-1">
                  <Label htmlFor="payment_method">Mode de paiement <span className="text-red-500">*</span></Label>
                  {/* <SInput
                    id="payment_method"
                    {...register("payment_method", { required: "Le mode de paiement est requis" })}
                    placeholder="Ex: Orange Money"
                    className={errors.payment_method ? "border-red-500" : ""}
                  /> */}
                  <Controller
                    name="payment_method"
                    control={control}
                    rules={{ required: "Veuillez choisir un mode de paiement" }}
                    render={({ field }) => (
                      <div className="flex flex-col">
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                          disabled={isSubmitting}
                        >
                          <SelectTrigger className={errors.payment_method ? "border-red-500" : ""}>
                            <SelectValue placeholder="Choisir le mode" />
                          </SelectTrigger>
                          <SelectContent>
                            {PAYMENT_METHODS.map((method) => (
                              <SelectItem key={method.value} value={method.value}>
                                {method.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {/* <FormError message={errors.payment_method?.message} /> */}
                      </div>
                    )}
                  />
                  {errors.payment_method && <p className="text-red-500 text-sm">{errors.payment_method.message}</p>}
                </div>

                {/* Quantity */}
                <div className="space-y-1">
                  <Label htmlFor="quantity">Quantité <span className="text-red-500">*</span></Label>
                  <SInput
                    id="quantity"
                    type="number"
                    {...register("quantity", { valueAsNumber: true, required: "Requis", min: 1 })}
                  />
                  {errors.quantity && <p className="text-red-500 text-sm">{errors.quantity.message}</p>}
                </div>

                {/* Amount (Unit Price) */}
                <div className="space-y-1">
                  <Label htmlFor="amount">Prix Unitaire <span className="text-red-500">*</span></Label>
                  <SInput
                    id="amount"
                    type="number"
                    {...register("amount", { valueAsNumber: true, required: "Prix requis" })}
                    placeholder="25000"
                    className={errors.amount ? "border-red-500" : ""}
                  />
                  {errors.amount && <p className="text-red-500 text-sm">{errors.amount.message}</p>}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  {...register("description")}
                  placeholder="Notes additionnelles..."
                  className="resize-none min-h-[100px]"
                />
              </div>
            </fieldset>
          </form>
        </div>

        <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
          <div className="flex items-center space-x-3 justify-end w-full">
            <Button
              variant="outline"
              type="button"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Annuler
            </Button>
            <Button
              form="update-expense-form"
              type="submit"
              disabled={isSubmitting}
              variant="info"
              className="min-w-[150px] bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
            >
              <Save className="w-4 h-4 mr-2" />
              {isSubmitting ? "Mise à jour..." : "Enregistrer les modifications"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}