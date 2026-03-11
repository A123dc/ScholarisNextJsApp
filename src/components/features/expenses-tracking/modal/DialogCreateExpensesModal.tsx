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
import { Button } from "@/components/ui/button";
import { Input as SInput } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Save } from "lucide-react";
import { ICreateExpense } from "@/types/expensesTrackingType";
import { DatePicker } from "@/components/DatePicker";

const emptyDefaults: ICreateExpense = {
    title: "",
    quantity: 1,
    unit_price: "",
    Total: "0",
    Payment_Method: "CASH",
    Description: "",
    Date: new Date().toISOString().split('T')[0],
    status: "PENDING",
};

interface DialogCreateExpensesModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (data: ICreateExpense) => Promise<boolean>;
}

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
        watch,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<ICreateExpense>({
        defaultValues: emptyDefaults,
    });

    // Calculate Total automatically
    const quantity = watch("quantity");
    const unitPrice = watch("unit_price");

    useEffect(() => {
        const total = (Number(quantity) || 0) * (Number(unitPrice) || 0);
        setValue("Total", total.toString());
    }, [quantity, unitPrice, setValue]);

    // Reset form when modal closes/opens
    useEffect(() => {
        if (!open) {
            reset(emptyDefaults);
        }
    }, [open, reset]);

    const onSubmit = async (data: ICreateExpense) => {
        const isSuccess = await onSave(data);
        if (isSuccess) {
            onOpenChange(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
                <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                    <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                        Nouvelle dépense
                    </DialogTitle>
                    <DialogDescription className="text-left text-sm text-slate-500 mt-1">
                        Remplissez les informations ci-dessous pour enregistrer une nouvelle dépense.
                    </DialogDescription>
                </DialogHeader>

                <div className="p-6 overflow-y-auto">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                            <div className="space-y-1">
                                <Label htmlFor="title">Libellé <span className="text-red-500">*</span></Label>
                                <SInput
                                    id="title"
                                    {...register("title", { required: "La désignation est requise" })}
                                    placeholder="Ex: Fournitures de bureau"
                                    className={errors.title ? "border-red-500 h-10" : "h-10"}
                                />
                                {errors.title && <p className="text-red-500 text-sm">{errors.title.message}</p>}
                            </div>

                            <div className="space-y-1">
                                <Controller
                                    name="Date"
                                    control={control}
                                    rules={{ required: "La date est requise" }}
                                    render={({ field }) => (
                                        <DatePicker
                                            label="Date"
                                            selected={field.value ? new Date(field.value) : undefined}
                                            onChange={(date) => field.onChange(date?.toISOString().split('T')[0])}
                                        />
                                    )}
                                />
                                {errors.Date && <p className="text-red-500 text-sm px-1">{errors.Date.message}</p>}
                            </div>

                            <div className="space-y-1">
                                <Label htmlFor="quantity">Quantité</Label>
                                <SInput
                                    id="quantity"
                                    type="number"
                                    {...register("quantity", { min: 1 })}
                                    className="h-10"
                                />
                            </div>

                            <div className="space-y-1">
                                <Label htmlFor="unit_price">Prix Unitaire (FCFA)</Label>
                                <SInput
                                    id="unit_price"
                                    type="number"
                                    {...register("unit_price", { required: "Prix requis" })}
                                    className="h-10"
                                />
                            </div>

                            <div className="space-y-1">
                                <Label htmlFor="Total">Total</Label>
                                <SInput
                                    id="Total"
                                    {...register("Total")}
                                    readOnly
                                    className="bg-slate-100 h-10"
                                />
                            </div>

                            <div className="space-y-1">
                                <Label>Mode de paiement</Label>
                                <Controller
                                    name="Payment_Method"
                                    control={control}
                                    render={({ field }) => (
                                        <Select value={field.value} onValueChange={field.onChange}>
                                            <SelectTrigger className="h-10">
                                                <SelectValue placeholder="Choisir" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="CASH">Espèces</SelectItem>
                                                <SelectItem value="MOBILE_MONEY">Mobile Money</SelectItem>
                                                <SelectItem value="BANK_TRANSFER">Carte bancaire</SelectItem>
                                                <SelectItem value="ORANGE_MONEY">Orange Money</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                        </div>

                        {/* Description - Full Width (Outside the grid) */}
                        <div className="space-y-1">
                            <Label htmlFor="Description">Description</Label>
                            <Textarea
                                id="Description"
                                {...register("Description")}
                                placeholder="Notes additionnelles..."
                                className="resize-none min-h-[100px]"
                            />
                        </div>

                    </form>
                </div>

                <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
                    <div className="flex items-center space-x-3 justify-end">
                        <Button
                            variant="outline"
                            type="button"
                            onClick={() => onOpenChange(false)}
                            disabled={isSubmitting}
                        >
                            Annuler
                        </Button>
                        <Button
                            type="button"
                            onClick={handleSubmit(onSubmit)}
                            disabled={isSubmitting}
                            variant="info"
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
                        >
                            <Save className="w-4 h-4 mr-2" />
                            {isSubmitting ? "Création en cours..." : "Créer la dépense"}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}