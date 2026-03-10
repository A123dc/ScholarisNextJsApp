'use client';

import React, { useState, useMemo } from 'react';
import { Button } from "@/components/ui/button";
import { CalendarDays, CheckCircle, AlertCircle, Info } from "lucide-react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Absence } from "@/types/studentmyabsencesTypes";

interface DialogFilterReportAbsenceModalProps {
    filteredAbsences: Absence[];
    isOpen: boolean;
    onClose: () => void;
}

type Period = 'all' | 'week' | 'month' | 'three_months' | 'six_months';

export default function DialogFilterReportAbsenceModal({
    filteredAbsences,
    isOpen,
    onClose
}: DialogFilterReportAbsenceModalProps) {

    const [selectedPeriod, setSelectedPeriod] = useState<Period>('all');

    const periodLabels: Record<Period, string> = {
        all: "Toute la période",
        week: "7 derniers jours",
        month: "Ce mois",
        three_months: "3 derniers mois",
        six_months: "6 derniers mois"
    };

    const absencesWithPeriodFilter = useMemo(() => {
        if (selectedPeriod === 'all') return filteredAbsences;

        const now = new Date();
        const startDate = new Date();

        if (selectedPeriod === 'week') {
            startDate.setDate(now.getDate() - 7);
        } else if (selectedPeriod === 'month') {
            startDate.setMonth(now.getMonth() - 1);
        } else if (selectedPeriod === 'three_months') {
            startDate.setMonth(now.getMonth() - 3);
        } else if (selectedPeriod === 'six_months') {
            startDate.setMonth(now.getMonth() - 6);
        }

        return filteredAbsences.filter(absence => {
            if (!absence.recorded_at) return false;
            const absenceDate = new Date(absence.recorded_at);
            return absenceDate >= startDate && absenceDate <= now;
        });
    }, [filteredAbsences, selectedPeriod]);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
                <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                    <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                        Filtrer vos Absence(s)
                    </DialogTitle>
                </DialogHeader>

                <div className="overflow-y-auto px-6 py-8">
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2 text-slate-700 font-semibold">
                                <CalendarDays className="w-4 h-4" />
                                Filtrer par période<span className="text-red-500">*</span>
                            </Label>
                            <Select
                                value={selectedPeriod}
                                onValueChange={(value) => setSelectedPeriod(value as Period)}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Sélectionner une période" />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.entries(periodLabels).map(([value, label]) => (
                                        <SelectItem key={value} value={value}>
                                            {label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <div className="pt-2">
                                {absencesWithPeriodFilter.length === 0 ? (
                                    <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-100 text-red-700 text-sm animate-in fade-in slide-in-from-top-1">
                                        <AlertCircle className="w-4 h-4 shrink-0" />
                                        <span>Aucune absence trouvée pour <strong>{periodLabels[selectedPeriod].toLowerCase()}</strong>.</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 text-sm animate-in fade-in slide-in-from-top-1">
                                        <Info className="w-4 h-4 shrink-0" />
                                        <span>{absencesWithPeriodFilter.length} absence(s) trouvée(s) pour cette période.</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
                    <div className="flex items-center space-x-3 justify-end w-full">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                        >
                            Annuler
                        </Button>
                        <Button
                            variant={"info"}
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30 disabled:opacity-50"
                            disabled={absencesWithPeriodFilter.length === 0}
                        >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Enregistrer
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}