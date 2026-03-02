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
import {
    ClipboardList,
    Clock,
    Calendar,
    FileText,
    Type,
    MessageSquare,
    Save
} from "lucide-react";
import { IUpdateTimesheetEntry } from "@/types/teacherTimesheetTypes";
import { DatePicker } from "@/components/DatePicker";

interface DialogUpdateTimesheetEntryModalProps {
    isOpen: boolean;
    onClose: () => void;
    entryData: IUpdateTimesheetEntry | null;
    onUpdate: (data: IUpdateTimesheetEntry, entryCode: string) => Promise<void>;
}

export function DialogUpdateTimesheetEntryModal({
    isOpen,
    onClose,
    entryData,
    onUpdate,
}: DialogUpdateTimesheetEntryModalProps) {

    const {
        handleSubmit,
        control,
        reset,
        formState: { isSubmitting, errors },
    } = useForm<IUpdateTimesheetEntry>();

    useEffect(() => {
        if (entryData && isOpen) {
            // We cast to 'any' temporarily to access duration_minutes if it's not in the interface
            const rawData = entryData as any;

            reset({
                ...entryData,
                notes: entryData.notes || "",
                // FIX: Use manual if it exists, otherwise use the original duration from the table
                manual_duration_minutes: entryData.manual_duration_minutes ?? rawData.duration_minutes ?? 0,
                entry_date: entryData.entry_date?.split('T')[0] || "",
            });
        }
    }, [entryData, isOpen, reset]);

    const onSubmit = async (data: IUpdateTimesheetEntry) => {
        if (!entryData) return;

        // Use parseFloat or Number, and ensure it defaults to 0 if something goes wrong
        const sanitizedData = {
            ...data,
            manual_duration_minutes: Number(data.manual_duration_minutes) || 0,
            notes: data.notes?.trim() === "" ? null : data.notes,
        };

        console.log("Sending to server:", sanitizedData); // Check your console!
        await onUpdate(sanitizedData, entryData.entry_code);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
                <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                    <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        <ClipboardList className="w-6 h-6 text-indigo-600" />
                        Modifier l'entrée du relevé
                    </DialogTitle>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto p-6">
                    <form id="update-entry-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <fieldset disabled={isSubmitting} className="space-y-6 group">

                            {/* Grid Container for the first two pairs */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                {/* COLUMN 1: Titre de l'activité */}
                                <div className="space-y-2">
                                    <Label className="flex items-center gap-2">Titre de l'activité</Label>
                                    <Controller
                                        name="activity_title"
                                        control={control}
                                        render={({ field }) => (
                                            <Input
                                                {...field}
                                                readOnly
                                                className="w-full bg-slate-50 cursor-not-allowed"
                                            />
                                        )}
                                    />
                                </div>

                                {/* COLUMN 2: Type d'activité */}
                                <div className="space-y-2">
                                    <Label>Type d'activité</Label>
                                    <Controller
                                        name="activity_type"
                                        control={control}
                                        render={({ field }) => (
                                            <Input
                                                {...field}
                                                readOnly
                                                className="bg-slate-50 w-full cursor-not-allowed"
                                            />
                                        )}
                                    />
                                </div>

                                {/* COLUMN 1: Durée (minutes) - MODIFIABLE */}
                                <div className="space-y-2">
                                    <Label className="flex items-center gap-2 font-medium">
                                        Durée (minutes)
                                    </Label>
                                    <Controller
                                        name="manual_duration_minutes"
                                        control={control}
                                        rules={{ required: "Requis", min: { value: 0.1, message: "Min 0.1" } }}
                                        render={({ field }) => (
                                            <Input
                                                type="number"
                                                step="0.1" // Add this to allow decimals like 1.5
                                                {...field}
                                                // Logic to ensure 1.5 doesn't get turned into "1" or "0"
                                                value={field.value !== undefined && field.value !== null ? field.value : ""}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    // Use parseFloat to preserve decimals
                                                    field.onChange(val === "" ? "" : parseFloat(val));
                                                }}
                                                className="w-full"
                                            />
                                        )}
                                    />
                                    {errors.manual_duration_minutes && (
                                        <p className="text-xs text-red-500 font-medium">{errors.manual_duration_minutes.message}</p>
                                    )}
                                </div>

                                {/* COLUMN 2: Date de l'entrée */}
                                <div className="space-y-2">
                                    <Label className="flex items-center gap-2">Date de l'entrée</Label>
                                    <Controller
                                        name="entry_date"
                                        control={control}
                                        render={({ field }) => (
                                            <div className="px-3 py-2 border rounded-md bg-slate-50 cursor-not-allowed h-10 flex items-center">
                                                {field.value ? new Date(field.value).toLocaleDateString() : "Non définie"}
                                            </div>
                                        )}
                                    />
                                </div>
                            </div>

                            {/* Full Width Section for Notes */}
                            <div className="pt-4 border-t border-slate-100">
                                <div className="space-y-2">
                                    <Label className="flex items-center gap-2 font-medium">
                                        Notes / Commentaires
                                    </Label>
                                    <Controller
                                        name="notes"
                                        control={control}
                                        render={({ field }) => (
                                            <Textarea
                                                {...field}
                                                value={field.value || ""}
                                                placeholder="Observations éventuelles..."
                                                className="min-h-[100px] resize-none w-full"
                                            />
                                        )}
                                    />
                                </div>
                            </div>

                        </fieldset>
                    </form>
                </div>

                <DialogFooter className="p-6 border-t bg-slate-50 gap-3">
                    <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
                        Annuler
                    </Button>
                    <Button
                        type="submit"
                        form="update-entry-form"
                        disabled={isSubmitting}
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
                    >
                        {isSubmitting ? (
                            "Enregistrement..."
                        ) : (
                            <span className="flex items-center gap-2">
                                <Save className="w-4 h-4" />
                                Sauvegarder les modifications
                            </span>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}