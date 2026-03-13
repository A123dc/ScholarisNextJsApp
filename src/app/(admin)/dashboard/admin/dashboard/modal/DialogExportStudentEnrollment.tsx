"use client";

import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { X, Loader2, AlertCircle, FileText, ChevronRight, Download } from "lucide-react";
import { useStudentEnrollmentReport } from "@/hooks/feature/dashboard/useDashboardData";
import { Combobox, Option } from "@/components/ui/Combobox";

interface DialogExportStudentEnrollmentProps {
    isOpen: boolean;
    onClose: () => void;
    curriculumOptions: Option[];
}

export default function DialogExportStudentEnrollment({
    isOpen,
    onClose,
    curriculumOptions,
}: DialogExportStudentEnrollmentProps) {
    const [step, setStep] = useState<"FILTER" | "VIEWER">("FILTER");
    const [selectedCurriculum, setSelectedCurriculum] = useState<string>("");

    const handleManualClose = () => {
        onClose();
        // Reset l'état après une petite latence pour éviter le flash visuel pendant la fermeture
        setTimeout(() => {
            setStep("FILTER");
            setSelectedCurriculum("");
        }, 300);
    };

    const selectedLabel = useMemo(() => {
        return curriculumOptions.find(opt => opt.value === selectedCurriculum)?.label || "";
    }, [selectedCurriculum, curriculumOptions]);

    // Utilisation du hook spécifique pour les rapports d'inscription
    const { pdfUrl, isLoading, error } = useStudentEnrollmentReport(
        step === "VIEWER" ? selectedCurriculum : undefined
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
                            <FileText className="h-5 w-5 text-indigo-600" />
                            {step === "FILTER" ? "Rapport des Inscriptions" : "Aperçu du Rapport"}
                        </h2>

                        {step === "VIEWER" && (
                            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                                <span className="font-medium">Filière : {selectedLabel}</span>
                            </div>
                        )}
                    </div>

                    <button onClick={handleManualClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-all">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                {/* BODY */}
                <div className="flex-1 overflow-hidden flex flex-col">
                    {step === "FILTER" ? (
                        <div className="p-8 space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <Label className="text-base">Sélectionner la Filière</Label>
                                    <p className="text-sm text-slate-500">
                                        Choisissez la formation pour laquelle vous souhaitez générer la liste des étudiants inscrits.
                                    </p>
                                </div>

                                <Combobox
                                    options={curriculumOptions}
                                    value={selectedCurriculum}
                                    onChange={setSelectedCurriculum}
                                    placeholder="Rechercher une formation (ex: Licence SWE...)"
                                    className="w-full"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
                                <Button variant="outline" onClick={handleManualClose}>Annuler</Button>
                                <Button
                                    disabled={!selectedCurriculum}
                                    onClick={() => setStep("VIEWER")}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20"
                                >
                                    Générer le Rapport <ChevronRight className="ml-2 h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 bg-slate-100 dark:bg-slate-950 flex flex-col relative">
                            {isLoading ? (
                                <div className="flex flex-col items-center justify-center flex-1 bg-white dark:bg-gray-900">
                                    <Loader2 className="animate-spin text-indigo-600 mb-3" size={48} />
                                    <p className="font-semibold animate-pulse">Extraction des données et génération du PDF...</p>
                                </div>
                            ) : error ? (
                                <div className="flex flex-col items-center justify-center flex-1 p-8 text-center bg-white dark:bg-gray-900">
                                    <div className="bg-red-50 p-4 rounded-full mb-4">
                                        <AlertCircle className="h-10 w-10 text-red-500" />
                                    </div>
                                    <h3 className="text-lg font-bold mb-2">Échec de la génération</h3>
                                    <p className="text-red-600 max-w-md mb-6">{error}</p>
                                    <Button variant="outline" onClick={() => setStep("FILTER")}>Modifier les paramètres</Button>
                                </div>
                            ) : pdfUrl ? (
                                <>
                                    {/* Toolbar optionnelle pour mobile ou actions rapides */}
                                    <div className="absolute top-4 right-10 z-10">
                                         <a href={pdfUrl} download={`Inscriptions_${selectedLabel}.pdf`}>
                                            <Button size="sm" className="bg-white/90 backdrop-blur shadow-sm text-slate-700 hover:bg-white border">
                                                <Download className="h-4 w-4 mr-2" /> Télécharger
                                            </Button>
                                         </a>
                                    </div>
                                    <iframe
                                        src={`${pdfUrl}#toolbar=1`}
                                        className="w-full h-full border-none"
                                        title="Student Enrollment Report"
                                    />
                                </>
                            ) : null}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}