"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { X, Loader2, AlertCircle, FileText } from "lucide-react";
import { useStudentsListByDemography } from "@/hooks/feature/students/useEnrollmentHistory";

interface DialogStudentDemographyViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DialogStudentDemographyViewerModal({
  isOpen,
  onClose,
}: DialogStudentDemographyViewerModalProps) {
  // Le hook gère déjà la récupération automatique basée sur l'année académique du store
  const { pdfUrl, isLoading, error, refresh } = useStudentsListByDemography();

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" 
      onClick={onClose}
    >
      <div 
        className="max-w-6xl h-[95vh] w-full bg-white dark:bg-gray-900 rounded-xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 dark:bg-slate-900 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-none">
                Démographie des étudiants
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Aperçu de la liste globale par année académique
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={onClose} 
              className="p-2 hover:bg-gray-200 dark:hover:bg-slate-800 rounded-full transition-all group"
            >
              <X className="h-6 w-6 text-slate-500 group-active:scale-90" />
            </button>
          </div>
        </div>

        {/* BODY */}
        <div className="flex-1 bg-slate-100 dark:bg-slate-950 relative flex flex-col">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center flex-1 bg-white/80 backdrop-blur-sm">
              <div className="relative">
                <Loader2 className="animate-spin text-blue-600 mb-4" size={48} />
                <FileText className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 text-blue-400" />
              </div>
              <p className="text-base font-semibold text-slate-700 animate-pulse">
                Génération du rapport démographique...
              </p>
              <p className="text-sm text-slate-500 mt-2">Cela peut prendre quelques secondes.</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center flex-1 p-8 text-center bg-white">
              <div className="bg-red-50 p-6 rounded-full mb-4">
                <AlertCircle className="h-12 w-12 text-red-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Impossible de charger le document</h3>
              <p className="text-slate-600 mb-6 max-w-md">{error}</p>
              <div className="flex gap-3">
                <Button variant="outline" onClick={onClose}>
                  Fermer
                </Button>
                <Button onClick={refresh} className="bg-blue-600 hover:bg-blue-700">
                  Réessayer
                </Button>
              </div>
            </div>
          ) : pdfUrl ? (
            <div className="flex-1 w-full h-full">
              <iframe 
                src={`${pdfUrl}#view=FitH`} 
                className="w-full h-full border-none" 
                title="Démographie Etudiants"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center flex-1 text-slate-500 italic">
              Aucune donnée disponible pour l&apos;année sélectionnée.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}