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
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Save } from "lucide-react";
import { IUpdateStatus } from "@/types/expensesTrackingType";
import { EXPENSES_STATUS } from "@/constant";

interface DialogUpdateStatusModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onUpdateStatus: (data: IUpdateStatus) => Promise<boolean>;
    currentStatus: string;
    transactionLabel: string;
}

export function DialogUpdateStatusModal({
    open,
    onOpenChange,
    onUpdateStatus,
    currentStatus,
    transactionLabel,
}: DialogUpdateStatusModalProps) {
    const {
        handleSubmit,
        control,
        reset,
        formState: { isSubmitting },
    } = useForm<IUpdateStatus>({
        defaultValues: { status_code: currentStatus },
    });

    useEffect(() => {
        if (open) {
            reset({ status_code: currentStatus });
        }
    }, [open, currentStatus, reset]);

    const onSubmit = async (data: IUpdateStatus) => {
        const isSuccess = await onUpdateStatus(data);
        if (isSuccess) {
            onOpenChange(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
                <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                    <DialogTitle className="text-left text-2xl font-bold text-slate-900 flex items-center gap-2">
                        Modifier le statut
                    </DialogTitle>
                    <DialogDescription className="text-left text-sm text-slate-500 mt-1">
                        Changer l&apos;état de la dépense : <span className="font-semibold text-slate-700">{transactionLabel}</span>
                    </DialogDescription>
                </DialogHeader>

                <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
                    <form id="update-status-form" onSubmit={handleSubmit(onSubmit)}>
                        <fieldset
                            disabled={isSubmitting}
                            className="space-y-4 transition-opacity duration-200 data-[disabled=true]:opacity-60"
                            data-disabled={isSubmitting}
                        >
                            <div className="space-y-2">
                                <Label>Nouveau statut <span className="text-red-500">*</span></Label>
                                <Controller
                                    name="status_code"
                                    control={control}
                                    rules={{ required: "Le statut est requis" }}
                                    render={({ field }) => (
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <SelectTrigger className="h-11">
                                                <SelectValue placeholder="Sélectionner un statut" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {EXPENSES_STATUS.map((status) => (
                                                    <SelectItem key={status.code} value={status.code}>
                                                        {status.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    )}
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
                            form="update-status-form"
                            type="submit"
                            disabled={isSubmitting}
                            variant="info"
                            className="min-w-[150px] bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
                        >
                           <Save className="w-4 h-4 mr-2" />
                            {isSubmitting ? "Mise à jour..." : "Confirmer le changement"}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}