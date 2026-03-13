"use client";

import React from "react";
import { X, Loader2, AlertCircle, FileText, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useModuleResultsReport } from "@/hooks/feature/exam/useEvaluationData";
import { IEvaluationDetail } from "@/types/examTypes";

export interface DialogModuleResultsViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  evaluation: IEvaluationDetail | null;
  curriculumCode: string | null;
}

export default function DialogModuleResultsViewerModal({
  isOpen,
  onClose,
  evaluation,
  curriculumCode,
}: DialogModuleResultsViewerModalProps) {
  
  // We only pass the codes to the hook if the modal is open to avoid 
  // background fetching before the user clicks.
  const { pdfUrl, isLoading, error, refresh } = useModuleResultsReport(
    isOpen ? evaluation?.schedule_code : null,
    isOpen ? curriculumCode : null,
    "fr"
  );

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" 
      onClick={onClose}
    >
      <div 
        className="max-w-6xl h-[90vh] w-full bg-white dark:bg-gray-900 rounded-xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 dark:bg-slate-900 flex items-center justify-between shrink-0">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
             {evaluation?.title || "Évaluation"}
            </h2>
            
            {/* <div className="flex items-center gap-2">
              <span>
                {evaluation?.title || "Évaluation"}
              </span>|
              <span>
                {evaluation?.schedule_code}
              </span>|
              <span className="text-sm bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold uppercase border border-slate-200">
                {curriculumCode}
              </span>
            </div> */}
          </div>

          <div className="flex items-center gap-2">
            {/* <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => refresh()} 
              disabled={isLoading}
              className="rounded-full"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button> */}
            <button 
              onClick={onClose} 
              className="p-2 hover:bg-gray-200 dark:hover:bg-slate-800 rounded-full transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-slate-200 dark:bg-slate-950 relative flex flex-col overflow-hidden">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center flex-1 bg-white dark:bg-gray-900">
              <Loader2 className="animate-spin text-blue-600 mb-3" size={40} />
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Génération du rapport de notes...
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center flex-1 p-8 text-center bg-white dark:bg-gray-900">
              <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-full mb-4">
                <AlertCircle className="h-10 w-10 text-red-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                Erreur de chargement
              </h3>
              <p className="text-red-600 dark:text-red-400 font-medium mb-6 max-w-md">
                {error}
              </p>
              <Button variant="outline" onClick={() => refresh()} className="gap-2">
                <RefreshCw className="h-4 w-4" />
                Réessayer
              </Button>
            </div>
          ) : pdfUrl ? (
            <div className="flex-1 w-full h-full">
              <iframe 
                src={`${pdfUrl}#toolbar=1&view=FitH`} 
                className="w-full h-full border-none" 
                title="Module Results PDF"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center flex-1 text-slate-400 bg-white dark:bg-gray-900">
              <FileText className="h-12 w-12 mb-2 opacity-20" />
              <p>Aucune donnée disponible pour cette sélection.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}