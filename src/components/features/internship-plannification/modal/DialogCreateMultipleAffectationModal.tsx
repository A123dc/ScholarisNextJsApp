/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import { format, parseISO } from "date-fns";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import Badge from '@/components/custom-ui/Badge';
import { Textarea } from "@/components/ui/textarea";
import { DatePicker } from "@/components/DatePicker";
import { useInternshipLocations } from "@/hooks/feature/plannification-area/useplanningInternshipArea";
import { ICreateMultipleAffectation } from "@/types/plannificationInternshipAreasTypes";
import { IAssignedLocation } from "@/types/plannificationInternshipAreasTypes";

interface MultipleAssignmentModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    selectedEnrollmentCodes: string[];
    students: any[];
    internshipCode: string;
    defaultStartDate?: string;
    defaultEndDate?: string;
    onConfirm: (location_code: string, data: ICreateMultipleAffectation) => void;
    isSubmitting?: boolean;
}

export function DialogCreateMultipleAffectationModal({
    isOpen,
    onOpenChange,
    selectedEnrollmentCodes,
    students,
    internshipCode,
    defaultStartDate,
    defaultEndDate,
    onConfirm,
    isSubmitting = false,
}: MultipleAssignmentModalProps) {
    const { locations, loading: loadingLocations } = useInternshipLocations(internshipCode);

    const [selectedLocation, setSelectedLocation] = useState<string>("");
    const [notes, setNotes] = useState<string>("");

    const [placementDate, setPlacementDate] = useState<Date | undefined>(new Date());
    const [startDate, setStartDate] = useState<Date | undefined>(undefined);
    const [endDate, setEndDate] = useState<Date | undefined>(undefined);

    useEffect(() => {
        if (isOpen) {
            if (defaultStartDate) {
                setStartDate(parseISO(defaultStartDate));
            }
            if (defaultEndDate) {
                setEndDate(parseISO(defaultEndDate));
            }
            setPlacementDate(new Date());
        } else {
            setSelectedLocation("");
        }
    }, [isOpen, defaultStartDate, defaultEndDate]);
    useEffect(() => {
        if (!isOpen) {
            setSelectedLocation("");
        }
    }, [isOpen]);

    const handleConfirm = () => {
        if (!placementDate || !startDate || !endDate || !selectedLocation) return;

        onConfirm(selectedLocation, {
            enrollment_codes: selectedEnrollmentCodes,
            placement_date: format(placementDate, "yyyy-MM-dd"),
            start_date: format(startDate, "yyyy-MM-dd"),
            end_date: format(endDate, "yyyy-MM-dd"),
            status: "PLANNED",
            final_notes: notes,
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden border-none shadow-2xl">
                <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-white z-10">
                    <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                          Affecter au terrain
                    </DialogTitle>
                    <DialogDescription className="text-left text-sm text-slate-500 mt-1">
                        Configuration pour {selectedEnrollmentCodes.length} étudiant(s).
                    </DialogDescription>
                </DialogHeader>

                <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto space-y-8">
                    {/* SECTION 1: ÉTUDIANTS SÉLECTIONNÉS */}
                    <div className="space-y-3">
                        <Label className="text-xs font-semibold uppercase text-slate-600 tracking-wider flex justify-between items-center">
                            <span>Étudiants sélectionnés</span>
                        </Label>
                        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-1 bg-slate-50 border border-slate-200 rounded-xl shadow-sm custom-scrollbar">
                            {selectedEnrollmentCodes.map((code) => {
                                const student = students.find((s) => s.enrollment_code === code);
                                return (
                                    <Badge
                                        key={code}
                                        variant="info"
                                        size="xs"
                                        label={student?.name || code}
                                    />
                                );
                            })}
                        </div>
                    </div>

                    {/* SECTION 2: DESTINATION */}
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label className="text-sm font-medium">Terrain de stage destination <span className="text-red-500">*</span></Label>
                            <Select value={selectedLocation} onValueChange={setSelectedLocation} disabled={loadingLocations}>
                                <SelectTrigger className="h-12 border-slate-200 focus:ring-blue-500">
                                    <SelectValue placeholder={loadingLocations ? "Chargement..." : "Choisir un terrain"} />
                                </SelectTrigger>
                                <SelectContent>
                                    {locations?.map((loc: IAssignedLocation) => {
                                        const capacity = loc.default_capacity ?? 0;
                                        const occupancy = loc.current_occupancy ?? loc.occupancy ?? 0;
                                        const available = capacity - occupancy;
                                        const canAccommodate = available >= selectedEnrollmentCodes.length;

                                        return (
                                            <SelectItem
                                                key={loc.internship_location_code}
                                                value={loc.internship_location_code}
                                                disabled={!canAccommodate}
                                            >
                                                <div className="flex flex-col text-left py-1">
                                                    <span>
                                                        {loc.location?.hospital_name || "Hôpital"} - {loc.location?.name || "Service"}
                                                    </span>
                                                </div>
                                            </SelectItem>
                                        );
                                    })}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* SECTION 3: CALENDRIER (Regroupé avec fond coloré) */}
                        <div className="bg-slate-50/50 border border-slate-100 p-4 rounded-xl">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <DatePicker
                                        label="Date d'affectation"
                                        selected={placementDate}
                                        onChange={setPlacementDate}
                                    />
                                </div>

                                <DatePicker
                                    label="Date de début du stage"
                                    selected={startDate}
                                    onChange={setStartDate}
                                />
                                <DatePicker
                                    label="Date de fin du stage"
                                    selected={endDate}
                                    onChange={setEndDate}
                                    minDate={startDate}
                                />
                            </div>
                        </div>
                    </div>

                    {/* SECTION 4: NOTES */}
                    <div className="space-y-2">
                        <Label className="text-sm font-medium">Notes Finale</Label>
                        <Textarea
                            placeholder="Précisions sur l'affectation, documents requis..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="min-h-[100px] resize-none border-slate-200 focus:ring-blue-500"
                        />
                    </div>
                </div>

                <DialogFooter className="p-6 border-t border-slate-200 bg-white">
                    <div className="flex items-center space-x-3 justify-end w-full">
                        <Button
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isSubmitting}
                        >
                            Annuler
                        </Button>
                        <Button
                            onClick={handleConfirm}
                            disabled={!selectedLocation || !startDate || !endDate || isSubmitting}
                            variant="info"
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
                        >
                            {isSubmitting ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Save className="mr-2 h-4 w-4" />
                            )}
                            Confirmer l&apos;affectation
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}