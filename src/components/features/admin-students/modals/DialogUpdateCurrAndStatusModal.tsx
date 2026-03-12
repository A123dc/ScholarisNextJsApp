"use client";

import React, { useEffect } from 'react';
import { useForm, Controller } from "react-hook-form";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Save } from "lucide-react";
import { useFactorizedProgramStore } from '@/store/programStore';
import { IUpdateEnrollment } from '@/types/staffType';
import { ACADEMIC_RESULTS_STATUS } from '@/constant';

interface DialogUpdateCurrAndStatusModalProps {
    isOpen: boolean;
    onClose: () => void;
    studentName: string;
    currentCurriculumCode?: string;
    currentStatus?: string;
    currentNote?: string; // Added to map from history.notes
    onConfirm: (data: IUpdateEnrollment) => Promise<void>; 
    loading?: boolean;
}

export function DialogUpdateCurrAndStatusModal({
    isOpen,
    onClose,
    studentName,
    currentCurriculumCode,
    currentStatus,
    currentNote,
    onConfirm,
    loading
}: DialogUpdateCurrAndStatusModalProps) {
    const { factorizedPrograms } = useFactorizedProgramStore();

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { isSubmitting },
    } = useForm<IUpdateEnrollment>({
        defaultValues: {
            curriculum_code: currentCurriculumCode || "",
            status_code: currentStatus || "",
            note: currentNote || "",
        },
    });

    // Synchronize form values when modal opens or history selection changes
    useEffect(() => {
        if (isOpen) {
            reset({
                curriculum_code: currentCurriculumCode || "",
                status_code: currentStatus || "",
                note: currentNote || "",
            });
        }
    }, [isOpen, currentCurriculumCode, currentStatus, currentNote, reset]);

    // const onSubmit = async (data: IUpdateEnrollment) => {
    //     await onConfirm(data);
    // };

    // Inside DialogUpdateCurrAndStatusModal
const onSubmit = async (data: IUpdateEnrollment) => {
    // Map 'note' (from form) to 'notes' (expected by history list)
    // Add the property 'notes' to the object before sending
    const payload = {
        ...data,
        notes: data.note 
    };
    // Ensure onConfirm handles the mapped data
    await onConfirm(payload as any); 
};

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
                <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                    <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                        Mettre à jour le parcours
                    </DialogTitle>
                    <DialogDescription className="text-left text-sm text-slate-500 mt-1">
                        Modifier le niveau ou le statut académique de <strong>{studentName}</strong>.
                    </DialogDescription>
                </DialogHeader>

                <div className="p-6 overflow-y-auto">
                    <form id="modify-status-form" onSubmit={handleSubmit(onSubmit)} className="grid gap-5 py-4">
                        {/* Curriculum Selection */}
                        <div className="grid gap-2">
                            <Label htmlFor="curriculum_code">Nouveau Curriculum</Label>
                            <Controller
                                name="curriculum_code"
                                control={control}
                                rules={{ required: "La classe est requise" }}
                                render={({ field }) => (
                                    <Select value={field.value} onValueChange={field.onChange}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Choisir la classe cible" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {factorizedPrograms.map((prog) => (
                                                <React.Fragment key={prog.program.program_code}>
                                                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-slate-50">
                                                        {prog.program.program_name}
                                                    </div>
                                                    {prog.curriculums.map((curr) => (
                                                        <SelectItem key={curr.curriculum_code} value={curr.curriculum_code}>
                                                            {curr.curriculum_name} ({curr.study_level})
                                                        </SelectItem>
                                                    ))}
                                                </React.Fragment>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                        </div>

                        {/* Status Selection */}
                        <div className="grid gap-2">
                            <Label htmlFor="status_code">Décision académique</Label>
                            <Controller
                                name="status_code"
                                control={control}
                                render={({ field }) => (
                                    <Select value={field.value} onValueChange={field.onChange}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Sélectionner un statut" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {ACADEMIC_RESULTS_STATUS.map((status) => (
                                                <SelectItem key={status.value} value={status.value}>
                                                    <span>{status.label}</span>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                        </div>

                        {/* Note (Observations) */}
                        <div className="grid gap-2">
                            <Label htmlFor="note">Observations / Notes</Label>
                            <Textarea
                                id="note"
                                {...register("note")}
                                placeholder="Ex: Admis suite au jury de délibération..."
                                className="h-24 resize-none"
                            />
                        </div>
                    </form>
                </div>

                <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
                    <div className="flex items-center space-x-3 justify-end w-full">
                        <Button variant="outline" type="button" onClick={onClose} disabled={loading || isSubmitting}>
                            Annuler
                        </Button>
                        <Button
                            type="submit"
                            form="modify-status-form"
                            disabled={loading || isSubmitting}
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
                        >
                            <Save className="w-4 h-4 mr-2" />
                            {loading || isSubmitting ? "Mise à jour..." : "Enregistrer les modifications"}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}