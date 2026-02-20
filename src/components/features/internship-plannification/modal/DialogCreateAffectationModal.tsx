"use client";

import React, { useEffect, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Combobox, Option } from "@/components/ui/Combobox";
import {
    MapPin,
    UserCircle,
    Info,
    Loader2,
    ClipboardList
} from "lucide-react";

import { ICreateAffectation } from "@/types/plannificationInternshipAreasTypes";
import { useInternshipLocations } from "@/hooks/feature/plannification-area/useplanningInternshipArea";
import { DatePicker } from "@/components/DatePicker";

interface DialogCreateAffectationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: ICreateAffectation) => Promise<boolean>;
    internshipCode: string; // The selected session code
    enrollmentCode: string; // The selected student's enrollment code
    studentName?: string;   // For display purposes
    defaultDates?: { start: string; end: string }; // Pre-fill from internship session
}

export function DialogCreateAffectationModal({
    isOpen,
    onClose,
    onSave,
    internshipCode,
    enrollmentCode,
    studentName,
    defaultDates,
}: DialogCreateAffectationModalProps) {

    // 1. Fetch locations for the specific internship session
    const { locations, loading: loadingLocations } = useInternshipLocations(internshipCode);

    const {
        handleSubmit,
        control,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ICreateAffectation>({
        defaultValues: {
            enrollment_code: enrollmentCode,
            internship_location_code: "",
            placement_date: new Date().toISOString().split('T')[0],
            start_date: defaultDates?.start || "",
            end_date: defaultDates?.end || "",
            status: "PLANNED",
            final_notes: null,
        },
    });

    // 2. Transform locations into Combobox options
    const locationOptions = useMemo((): Option[] => {
        return locations.map((loc) => ({
            label: `${loc.location.name} (${loc.location.address || 'No address'})`,
            value: loc.internship_location_code,
        }));
    }, [locations]);

    // Reset form when modal opens or student changes
    useEffect(() => {
        if (isOpen) {
            reset({
                enrollment_code: enrollmentCode,
                internship_location_code: "",
                placement_date: new Date().toISOString().split('T')[0],
                start_date: defaultDates?.start || "",
                end_date: defaultDates?.end || "",
                status: "PLANNED",
                final_notes: null,
            });
        }
    }, [isOpen, enrollmentCode, reset, defaultDates]);

    const onSubmit = async (data: ICreateAffectation) => {
        const isSuccess = await onSave(data);
        if (isSuccess) onClose();
    };

    const formatDateDisplay = (dateStr: string | undefined) => {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
};

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
                <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                    <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        Affectation Manuelle
                    </DialogTitle>
                    <p className="text-sm text-slate-500">
                        Assigner un terrain de stage à l&apos;étudiant.
                    </p>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto p-6">
                    <form id="affectation-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8">

                        {/* Student Info (Read Only) */}
                        <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                            <UserCircle className="w-8 h-8 text-blue-600" />
                            <div>
                                <p className="text-[10px] uppercase font-bold text-blue-500 leading-tight">Candidat</p>
                                <p className="text-sm font-semibold text-blue-900">{studentName || enrollmentCode}</p>
                            </div>
                        </div>

                        {/* Location Selection */}
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-slate-400" /> Terrain de stage <span className="text-red-500">*</span>
                            </Label>
                            <Controller
                                name="internship_location_code"
                                control={control}
                                rules={{ required: "Veuillez choisir un terrain" }}
                                render={({ field }) => (
                                    <Combobox
                                        options={locationOptions}
                                        value={field.value}
                                        onChange={field.onChange}
                                        placeholder={loadingLocations ? "Chargement des terrains..." : "Sélectionner un lieu..."}
                                        emptyMessage={loadingLocations ? "Chargement..." : "Aucun terrain trouvé pour cette session."}
                                        className="w-full"
                                    />
                                )}
                            />
                            {errors.internship_location_code && (
                                <p className="text-xs text-destructive">{errors.internship_location_code.message}</p>
                            )}
                        </div>

                        {/* Date */}

                        <section className="space-y-4">
                            <h3 className="text-sm font-bold tracking-widest uppercase flex items-center gap-2">
                                <ClipboardList className="w-4 h-4" /> Date d&apos;affectation/ Stage
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-1 gap-4 bg-slate-50 p-4 rounded-lg border">
                                <div className="space-y-1.5 col-span-1">
                                    <Controller
                                        name="placement_date"
                                        control={control}
                                        rules={{ required: "La date d'affectation est requise" }}
                                        render={({ field }) => (
                                            <DatePicker
                                                label="Date d'affectation"
                                                selected={field.value ? new Date(field.value) : undefined}
                                                onChange={(date) => field.onChange(date?.toISOString().split('T')[0])}
                                            />
                                        )}
                                    />
                                </div>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* START DATE */}
                                <div className="space-y-1">
                                    <Controller
                                        name="start_date"
                                        control={control}
                                        rules={{ 
                                            required: "Date de début requise",
                                            validate: (value) => {
                                                if (!defaultDates?.start) return true;
                                                const selected = new Date(value);
                                                const minDate = new Date(defaultDates.start);
                                                
                                                return selected >= minDate || 
                                                    `La date doit être après le ${formatDateDisplay(defaultDates.start)}`;
                                            }
                                        }}
                                        render={({ field }) => (
                                            <div className="flex flex-col gap-1">
                                                <DatePicker
                                                    label="Date de Début (stage)"
                                                    selected={field.value ? new Date(field.value) : undefined}
                                                    onChange={(date) => field.onChange(date?.toISOString().split('T')[0])}
                                                />
                                                {errors.start_date && (
                                                    <p className="text-[10px] text-destructive font-bold bg-destructive/10 p-1 rounded">
                                                     {errors.start_date.message}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    />
                                </div>

                                {/* END DATE */}
                                <div className="space-y-1">
                                    <Controller
                                        name="end_date"
                                        control={control}
                                        rules={{ 
                                            required: "Date de fin requise",
                                            validate: {
                                                withinInterval: (value) => {
                                                    if (!defaultDates?.end) return true;
                                                    const selected = new Date(value);
                                                    const maxDate = new Date(defaultDates.end);
                                                    return selected <= maxDate || 
                                                        `La date doit être avant le ${formatDateDisplay(defaultDates.end)}`;
                                                },
                                                afterStart: (value, formValues) => {
                                                    const start = new Date(formValues.start_date);
                                                    const end = new Date(value);
                                                    return end >= start || "La date de fin ne peut pas être avant le début";
                                                }
                                            }
                                        }}
                                        render={({ field }) => (
                                            <div className="flex flex-col gap-1">
                                                <DatePicker
                                                    label="Date de Fin (stage)"
                                                    selected={field.value ? new Date(field.value) : undefined}
                                                    onChange={(date) => field.onChange(date?.toISOString().split('T')[0])}
                                                />
                                                {errors.end_date && (
                                                    <p className="text-[10px] text-destructive font-bold bg-destructive/10 p-1 rounded">
                                                    {errors.end_date.message}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    />
                                </div>
                            </div>
                            </div>
                        </section>

                        <div className="space-y-2">
                            <Label className="flex items-center gap-2 text-xs">
                                <Info className="w-3.5 h-3.5 text-slate-400" /> Notes finales / Observations
                            </Label>
                            <Controller
                                name="final_notes"
                                control={control}
                                render={({ field }) => (
                                    <textarea
                                        {...field}
                                        value={field.value || ""} // Ensure it doesn't pass null to a controlled input
                                        placeholder="Ajouter des notes ou consignes particulières..."
                                        className="w-full min-h-[80px] p-3 text-sm rounded-md border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                    />
                                )}
                            />
                        </div>
                    </form>
                </div>
                <DialogFooter className="p-6 border-t bg-slate-50 gap-3">
                    <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
                        Annuler
                    </Button>
                    <Button
                        type="submit"
                        form="affectation-form"
                        disabled={isSubmitting || loadingLocations}
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30">
                        {isSubmitting ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Création...
                            </>
                        ) : (
                            "Créer l'affectation"
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}