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
} from "@/components/ui/select"; // Ensure these are imported
import { Button } from "@/components/ui/button";
import { Input as SInput } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Save } from "lucide-react";
import { IExpenseTransaction } from "@/types/expensesTrackingType";
import { DatePicker } from "@/components/DatePicker";
import { PAYMENT_METHODS } from "@/constant";

const emptyDefaults: IExpenseTransaction = {
    transaction_label: "",
    quantity: 1,
    amount: 0,
    currency: "XAF",
    transaction_date: new Date().toISOString().split('T')[0],
    payment_method: "", // Defaulting to CASH
    status_code: "",
    description: "",
};

interface DialogCreateExpensesModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (data: IExpenseTransaction) => Promise<boolean>;
}

const FormError = ({ message }: { message?: string }) => (
    message ? <p className="text-xs font-medium text-red-500 mt-1">{message}</p> : null
);

export function DialogCreateExpensesModal({
    open,
    onOpenChange,
    onSave,
}: DialogCreateExpensesModalProps) {
    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<IExpenseTransaction>({
        defaultValues: emptyDefaults,
    });

    useEffect(() => {
        if (!open) reset(emptyDefaults);
    }, [open, reset]);

    const onSubmit = async (data: IExpenseTransaction) => {
        const isSuccess = await onSave(data);
        if (isSuccess) onOpenChange(false);
    };

    const handleCancel = () => {
        if (!isSubmitting) onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={handleCancel}>
            <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
                <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                    <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                        Nouvelle dépense
                    </DialogTitle>
                    <DialogDescription className="text-left text-sm text-slate-500 mt-1">
                        Remplissez les informations ci-dessous pour enregistrer une nouvelle dépense.
                    </DialogDescription>
                </DialogHeader>

                <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
                    <form id="create-expense-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <fieldset disabled={isSubmitting} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Libellé - Full Width */}
                                <div className="space-y-1 md:col-span-2">
                                    <Label htmlFor="transaction_label">Libellé <span className="text-red-500">*</span></Label>
                                    <SInput
                                        id="transaction_label"
                                        {...register("transaction_label", { required: "Le libellé est requis" })}
                                        placeholder="Ex: Achat fournitures"
                                        className={errors.transaction_label ? "border-red-500" : ""}
                                    />
                                    <FormError message={errors.transaction_label?.message} />
                                </div>

                                {/* Date */}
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
                                </div>

                                {/* Mode de Paiement */}
                                <div className="space-y-1">
                                    <Label>Mode de paiement <span className="text-red-500">*</span></Label>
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
                                                <FormError message={errors.payment_method?.message} />
                                            </div>
                                        )}
                                    />
                                </div>

                                {/* Quantité */}
                                <div className="space-y-1">
                                    <Label htmlFor="quantity">Quantité <span className="text-red-500">*</span></Label>
                                    <SInput
                                        id="quantity"
                                        type="number"
                                        {...register("quantity", {
                                            valueAsNumber: true,
                                            required: "Requis",
                                            min: { value: 1, message: "La quantité doit être au moins 1" }
                                        })}
                                        className={errors.quantity ? "border-red-500" : ""}
                                    />
                                    <FormError message={errors.quantity?.message} />
                                </div>

                                {/* Prix Unitaire */}
                                <div className="space-y-1">
                                    <Label htmlFor="amount">Prix Unitaire ({emptyDefaults.currency}) <span className="text-red-500">*</span></Label>
                                    <SInput
                                        id="amount"
                                        type="number"
                                        {...register("amount", {
                                            valueAsNumber: true,
                                            required: "Le montant est requis",
                                            min: { value: 0.01, message: "Le prix doit être supérieur à 0" }
                                        })}
                                        placeholder="25000"
                                        className={errors.amount ? "border-red-500" : ""}
                                    />
                                    <FormError message={errors.amount?.message} />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    {...register("description")}
                                    placeholder="Notes additionnelles..."
                                    className="resize-none min-h-[80px]"
                                />
                            </div>
                        </fieldset>
                    </form>
                </div>

                <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
                    <div className="flex items-center space-x-3 justify-end w-full">
                        <Button variant="outline" type="button" onClick={handleCancel} disabled={isSubmitting}>
                            Annuler
                        </Button>
                        <Button
                            type="submit"
                            form="create-expense-form"
                            disabled={isSubmitting}
                            variant="info"
                            className="min-w-[150px] bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30"
                        >
                            <Save className="w-4 h-4 mr-2" />
                            {isSubmitting ? "Création..." : "Créer la dépense"}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}