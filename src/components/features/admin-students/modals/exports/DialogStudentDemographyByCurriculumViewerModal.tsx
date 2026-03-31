"use client";

import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { X, Loader2, AlertCircle, FileText, ChevronRight } from "lucide-react";
import { useStudentsListbyCurriculum, useStudentsListDemographyByCurriculum } from "@/hooks/feature/students/useEnrollmentHistory";
import { Combobox, Option } from "@/components/ui/Combobox";

interface DialogStudentDemographyByCurriculumViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  curriculumOptions: Option[];
}

export default function DialogStudentDemographyByCurriculumViewerModal({
  isOpen,
  onClose,
  curriculumOptions,
}: DialogStudentDemographyByCurriculumViewerModalProps) {
  const [step, setStep] = useState<"FILTER" | "VIEWER">("FILTER");
  const [selectedCurriculum, setSelectedCurriculum] = useState<string>("");

  const handleManualClose = () => {
    onClose();
    // Reset state so next open starts fresh
    setStep("FILTER");
    setSelectedCurriculum("");
  };

  const selectedLabel = useMemo(() => {
    return curriculumOptions.find(opt => opt.value === selectedCurriculum)?.label || "";
  }, [selectedCurriculum, curriculumOptions]);

  const { pdfUrl, isLoading, error } = useStudentsListDemographyByCurriculum(
    step === "VIEWER" ? selectedCurriculum : undefined
  );

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-sm" 
      onClick={handleManualClose}
    >
      <div 
        className={`${
          step === 'VIEWER' ? 'max-w-6xl h-[95vh]' : 'max-w-2xl'
        } w-full bg-white dark:bg-gray-900 rounded-xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 relative`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 dark:bg-slate-900 flex items-center justify-between shrink-0">
          <div className="flex flex-col gap-1.5">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              {step === "FILTER" ? "Sélectionnez la formation." : "liste des étudiants."}
            </h2>
            
            {step === "VIEWER" && (
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <span className=" text-slate-700 dark:text-slate-300">
                  {selectedLabel}
                </span>
                <span className="text-sm bg-slate-100 px-2 py-0.5 rounded-full uppercase shrink-0 border border-slate-200">
                  {selectedCurriculum}
                </span>
              </div>
            )}
          </div>

          {step === "VIEWER" && (
            <button 
              onClick={handleManualClose} 
              className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-all group"
              title="Fermer l'aperçu"
            >
              <X className="h-6 w-6 group-active:scale-90" />
            </button>
          )}
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {step === "FILTER" ? (
            <div className="p-8 space-y-8">
              <div className="space-y-4">
                <div className="space-y-1">
                  <Label className=" font-medium">
                    Curriculum
                  </Label>
                </div>
                
                <Combobox 
                  options={curriculumOptions}
                  value={selectedCurriculum}
                  onChange={setSelectedCurriculum}
                  placeholder="Rechercher par nom ou code de formation..."
                  className="w-full"
                />
              </div>

              <div className="flex items-center justify-end gap-4 pt-6 border-t border-slate-100">
                <Button 
                  variant="outline" 
                  onClick={handleManualClose}
                  className="px-6 hover:bg-slate-100"
                >
                  Annuler
                </Button>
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
            <div className="flex-1 bg-slate-200 dark:bg-slate-950 relative flex flex-col">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center flex-1 bg-white/50 backdrop-blur-sm">
                  <Loader2 className="animate-spin text-blue-600 mb-3" size={48} />
                  <p className="text-base font-semibold text-slate-700 animate-pulse">
                    Traitement des données en cours...
                  </p>
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center flex-1 p-8 text-center bg-white">
                  <div className="bg-red-50 p-4 rounded-full mb-4">
                    <AlertCircle className="h-12 w-12 text-red-500" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">Erreur de génération</h3>
                  <p className="text-red-600 font-medium mb-6 max-w-md">{error}</p>
                  <Button variant="outline" onClick={() => setStep("FILTER")} className="border-blue-200 text-blue-700 hover:bg-blue-50">
                    Modifier les filtres
                  </Button>
                </div>
              ) : pdfUrl ? (
                <div className="flex-1 w-full h-full">
                  <iframe 
                    src={`${pdfUrl}#toolbar=1&view=FitH`} 
                    className="w-full h-full border-none shadow-inner" 
                    title="PDF Student List"
                  />
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}