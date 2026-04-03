"use client";

import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Save, Loader2 } from "lucide-react";
import { IUpdateRequest } from "@/types/requestType";
import { REQUEST_TYPES } from "@/constant";

interface DialogUpdateRequestProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    // We pass the existing request data to initialize the form
    initialData: (IUpdateRequest & { request_code: string }) | null;
    onSubmit: (requestCode: string, data: IUpdateRequest) => Promise<boolean>;
}

// Internal Form Data matches your IUpdateRequest
interface FormData {
    subject: string;
    type_code: string;
    initial_message: string;
}

const requestTypeOptions = Object.entries(REQUEST_TYPES).map(([key, value]) => ({
    label: value,
    value: key
}));

export function DialogUpdateRequest({
    open,
    onOpenChange,
    initialData,
    onSubmit,
}: DialogUpdateRequestProps) {
    const {
        control,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<FormData>({
        defaultValues: {
            subject: "",
            type_code: "",
            initial_message: "",
        },
    });

    // Effect to reset form with initialData when modal opens or initialData changes
    useEffect(() => {
        if (open && initialData) {
            reset({
                subject: initialData.subject,
                type_code: initialData.type_code,
                initial_message: initialData.initial_message,
            });
        } else if (!open) {
            reset();
        }
    }, [open, initialData, reset]);

    const onFormSubmit = async (data: FormData) => {
        if (!initialData?.request_code) return;

        const payload: IUpdateRequest = {
            subject: data.subject,
            type_code: data.type_code,
            initial_message: data.initial_message,
            attachments: initialData.attachments || [], // Keeping existing attachments
        };

        const success = await onSubmit(initialData.request_code, payload);

        if (success) {
            onOpenChange(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="md:min-w-2xl max-h-[95vh] p-0 gap-0 overflow-hidden">
                <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                    <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                        Modifier la requête
                    </DialogTitle>
                    <DialogDescription className="text-left text-sm text-slate-500 mt-1">
                        Modifiez les détails de votre demande ci-dessous
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onFormSubmit)}>
                    <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto space-y-5">
                        {/* Subject Field */}
                        <div className="space-y-2">
                            <Label htmlFor="subject" className="text-sm font-semibold">
                                Titre de la requête <span className="text-red-500">*</span>
                            </Label>
                            <Controller
                                name="subject"
                                control={control}
                                rules={{ required: "Le titre est requis" }}
                                render={({ field }) => (
                                    <Input
                                        id="subject"
                                        {...field}
                                        className="h-11"
                                        disabled={isSubmitting}
                                    />
                                )}
                            />
                            {errors.subject && (
                                <p className="text-sm text-red-500">{errors.subject.message}</p>
                            )}
                        </div>

                        {/* Type Code Field */}
                        <div className="space-y-2">
                            <Label htmlFor="type_code" className="text-sm font-semibold">
                                Catégorie <span className="text-red-500">*</span>
                            </Label>
                            <Controller
                                name="type_code"
                                control={control}
                                rules={{ required: "La catégorie est requise" }}
                                render={({ field }) => (
                                    <Select value={field.value} onValueChange={field.onChange} disabled={isSubmitting}>
                                        <SelectTrigger id="type_code" className="h-11">
                                            <SelectValue placeholder="Sélectionnez une catégorie" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {requestTypeOptions.map((type) => (
                                                <SelectItem key={type.value} value={type.value}>
                                                    {type.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            {errors.type_code && (
                                <p className="text-sm text-red-500">{errors.type_code.message}</p>
                            )}
                        </div>

                        {/* Message / Details Field */}
                        <div className="space-y-2">
                            <Label htmlFor="initial_message" className="text-sm font-semibold">
                                Description détaillée <span className="text-red-500">*</span>
                            </Label>
                            <Controller
                                name="initial_message"
                                control={control}
                                rules={{ required: "La description est requise" }}
                                render={({ field }) => (
                                    <Textarea
                                        id="initial_message"
                                        {...field}
                                        rows={6}
                                        className="resize-none"
                                        disabled={isSubmitting}
                                    />
                                )}
                            />
                            {errors.initial_message && (
                                <p className="text-sm text-red-500">
                                    {errors.initial_message.message}
                                </p>
                            )}
                        </div>

                        {/* <Alert className="border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800"> */}
                         <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800">
                            {/* <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-sm text-amber-800 dark:text-amber-200"> */}
                            <AlertCircle className="h-4 w-4 text-blue-600" />
                            <AlertDescription className="text-sm text-blue-800 dark:text-blue-200">
                                Note: Les modifications seront soumises à une nouvelle vérification par l&apos;administration.
                            </AlertDescription>
                        </Alert>
                    </div>

                    <DialogFooter className="border-t bg-slate-50 px-6 py-4 shrink-0 flex gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isSubmitting}
                            className="flex-1"
                        >
                            Annuler
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            variant={"info"}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Mise à jour...
                                </>
                            ) : (
                                <>
                                    <Save className="w-4 h-4 mr-2" />
                                    Enregistrer les modifications
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}