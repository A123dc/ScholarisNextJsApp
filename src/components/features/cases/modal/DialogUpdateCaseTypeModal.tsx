"use client";

import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileText, AlignLeft, Save } from "lucide-react";
import { IUpdateCaseType } from "@/types/caseType";

interface DialogUpdateCaseTypeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: IUpdateCaseType) => Promise<boolean>;
    initialData?: IUpdateCaseType | null;
    isUpdating?: boolean;
}

export function DialogUpdateCaseTypeModal({
    isOpen,
    onClose,
    onSave,
    initialData,
    isUpdating = false,
}: DialogUpdateCaseTypeModalProps) {

    const {
        handleSubmit,
        control,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<IUpdateCaseType>({
        defaultValues: {
            title: "",
            description: "",
        },
    });

    // Reset form with initial data when modal opens
    useEffect(() => {
        if (isOpen && initialData) {
            reset({
                title: initialData.title || "",
                description: initialData.description || "",
            });
        }
    }, [isOpen, initialData, reset]);

    const onSubmit = async (data: IUpdateCaseType) => {
        const isSuccess = await onSave(data);
        if (isSuccess) {
            onClose();
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => {
            if (!open && !isUpdating && !isSubmitting) {
                onClose();
            }
        }}>
            <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
                <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                    <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                        Modifier le Type de Cas
                    </DialogTitle>
                </DialogHeader>

                <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
                    <form id="update-case-type-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">

                        {/* Title Field */}
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2 text-slate-700 font-semibold">
                                Titre du Type
                            </Label>
                            <Controller
                                name="title"
                                control={control}
                                rules={{ required: "Le titre est requis" }}
                                render={({ field }) => (
                                    <Input
                                        {...field}
                                        placeholder="ex: Support Technique"
                                        className="bg-white border-slate-200 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                )}
                            />
                            {errors.title && (
                                <p className="text-red-500 text-xs italic">{errors.title.message}</p>
                            )}
                        </div>

                        {/* Description Field */}
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2 text-slate-700 font-semibold">
                                Description
                            </Label>
                            <Controller
                                name="description"
                                control={control}
                                rules={{ required: "La description est requise" }}
                                render={({ field }) => (
                                    <Textarea
                                        {...field}
                                        placeholder="Décrivez l'usage de ce type de dossier..."
                                        className="h-32 bg-white border-slate-200 resize-none leading-relaxed focus:ring-blue-500"
                                    />
                                )}
                            />
                            {errors.description && (
                                <p className="text-red-500 text-xs italic">{errors.description.message}</p>
                            )}
                        </div>

                    </form>
                </div>

                <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
                    <div className="flex items-center space-x-3 justify-end">
                        <Button
                            variant="outline"
                            onClick={onClose}
                            disabled={isSubmitting || isUpdating}
                            type="button"
                            className="text-slate-500 hover:bg-slate-100 border-slate-200"
                        >
                            Annuler
                        </Button>
                        <Button
                            type="submit"
                            form="update-case-type-form"
                            disabled={isSubmitting || isUpdating}
                            variant="info"
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
                        >
                            <Save className="w-4 h-4 mr-2" />
                            {(isSubmitting || isUpdating) ? "Mise à jour..." : "Mettre à jour"}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}