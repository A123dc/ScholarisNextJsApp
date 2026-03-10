"use client";

import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { X, Loader2, AlertCircle, Calendar as CalendarIcon, ChevronRight, FileText } from "lucide-react";
import { useWeeklyTimetable } from "@/hooks/feature/planifincation/useWeeklyTimetable";
import { Combobox, Option } from "@/components/ui/Combobox";
import { PLANIFICATION_FILTER } from "@/constant";

interface DialogExportWeeklyTimetableProps {
    isOpen: boolean;
    onClose: () => void;
    curriculumOptions: Option[];
    // We pass the current dates from the parent page
    currentStartDate?: string;
    currentEndDate?: string;
}

export default function DialogExportWeeklyTimetable({
    isOpen,
    onClose,
    curriculumOptions,
    currentStartDate,
    currentEndDate
}: DialogExportWeeklyTimetableProps) {
    const [step, setStep] = useState<"FILTER" | "VIEWER">("FILTER");
    const [selectedCurriculum, setSelectedCurriculum] = useState<string>("");

    const handleManualClose = () => {
        onClose();
        setStep("FILTER");
        setSelectedCurriculum("");
    };

    const selectedLabel = useMemo(() => {
        return curriculumOptions.find(opt => opt.value === selectedCurriculum)?.label || "";
    }, [selectedCurriculum, curriculumOptions]);

    // Use our custom hook
    const { pdfUrl, isLoading, error } = useWeeklyTimetable(
        step === "VIEWER" ? selectedCurriculum : undefined,
        currentStartDate,
        currentEndDate,
        "fr"
    );

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={handleManualClose}
        >
            <div
                className={`${step === 'VIEWER' ? 'max-w-6xl h-[95vh]' : 'max-w-2xl'
                    } w-full bg-white dark:bg-gray-900 rounded-xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 relative`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* HEADER */}
                <div className="p-5 border-b border-slate-200 bg-slate-50 dark:bg-slate-900 flex items-center justify-between shrink-0">
                    <div className="flex flex-col gap-1.5">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <CalendarIcon className="h-5 w-5 text-blue-600" />
                            {step === "FILTER" ? "Exporter l'emploi du temps" : "Aperçu de l'emploi du temps"}
                        </h2>

                        {step === "VIEWER" && (
                            <div className="flex items-center gap-2 text-sm">
                                <span className="font-medium italic">
                                    Semaine du {currentStartDate} au {currentEndDate}
                                </span>
                                <span className="font-medium">| {selectedLabel}</span>
                            </div>
                        )}
                    </div>

                    {step === "VIEWER" && (
                        <button onClick={handleManualClose} className="p-2 hover:bg-gray-100 rounded-full transition-all">
                            <X className="h-6 w-6" />
                        </button>
                    )}
                </div>

                {/* BODY */}
                <div className="flex-1 overflow-hidden flex flex-col">
                    {step === "FILTER" ? (
                        <div className="p-8 space-y-6">
                            {/* <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg flex gap-3">
                                <AlertCircle className="h-5 w-5 text-blue-500 shrink-0" />
                                <p className="text-sm text-blue-700">
                                    Le document sera généré pour la semaine actuellement affichée sur votre calendrier.
                                </p>
                            </div> */}

                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <Label>Sélectionner la Filière (Curriculum)</Label>
                                    <p className="text-xs text-slate-500">Choisissez la formation pour laquelle vous souhaitez générer le PDF.</p>
                                </div>

                                <Combobox
                                    options={curriculumOptions}
                                    value={selectedCurriculum}
                                    onChange={setSelectedCurriculum}
                                    placeholder="Rechercher une formation..."
                                    className="w-full"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-4 pt-6 border-t border-slate-100">
                                <Button variant="outline" onClick={handleManualClose}>Annuler</Button>
                                <Button
                                    disabled={!selectedCurriculum}
                                    onClick={() => setStep("VIEWER")}
                                     variant={"info"}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
                                >
                                    Générer le PDF <ChevronRight className="ml-2 h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 bg-slate-100 dark:bg-slate-950 flex flex-col">
                            {isLoading ? (
                                <div className="flex flex-col items-center justify-center flex-1">
                                    <Loader2 className="animate-spin text-blue-600 mb-3" size={48} />
                                    <p className="font-semibold">Génération du PDF...</p>
                                </div>
                            ) : error ? (
                                <div className="flex flex-col items-center justify-center flex-1 p-8 text-center bg-white">
                                    <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
                                    <h3 className="text-lg font-bold mb-2">Erreur</h3>
                                    <p className="text-red-600 mb-6">{error}</p>
                                    <Button variant="outline" onClick={() => setStep("FILTER")}>Retour aux filtres</Button>
                                </div>
                            ) : pdfUrl ? (
                                <iframe
                                    src={`${pdfUrl}#toolbar=1`}
                                    className="w-full h-full border-none"
                                    title="Weekly Timetable"
                                />
                            ) : null}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}