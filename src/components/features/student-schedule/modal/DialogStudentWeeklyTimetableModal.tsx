"use client";

import React from "react";
import { X, Loader2, AlertCircle, Calendar as CalendarIcon, FileText, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMyWeeklyTimetable } from "@/hooks/feature/student-schedule/useStudentScheduleData";

interface DialogStudentWeeklyTimetableModalProps {
    isOpen: boolean;
    onClose: () => void;
    studentCode: string;
    studentName: string;
    startDate: string;
    endDate: string; 
}

export default function DialogStudentWeeklyTimetableModal({
    isOpen,
    onClose,
    studentCode,
    studentName,
    startDate,
    endDate
}: DialogStudentWeeklyTimetableModalProps) {
    
    // Using the refined hook we just built
    const { pdfUrl, isLoading, error, refresh } = useMyWeeklyTimetable(
        isOpen ? studentCode : undefined,
        startDate,
        endDate,
        "fr"
    );

    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
        >
            <div 
                className="w-full max-w-5xl h-[90vh] bg-white dark:bg-gray-900 rounded-xl shadow-2xl flex flex-col overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* HEADER */}
                <div className="p-4 border-b flex items-center justify-between bg-slate-50 dark:bg-slate-900">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                            <CalendarIcon className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                                Mon Emploi du Temps
                            </h2>
                            <p className="flex items-center gap-1">
                                Semaine du <span className="font-medium">{new Date(startDate).toLocaleDateString('fr-FR')}</span> au <span className="font-medium">{new Date(endDate).toLocaleDateString('fr-FR')}</span>
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">  
                        <button 
                            onClick={onClose} 
                            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                {/* CONTENT AREA */}
                <div className="flex-1 bg-slate-100 dark:bg-slate-950 relative">
                    {isLoading ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 dark:bg-gray-900/80 z-10">
                            <Loader2 className="animate-spin text-blue-600 mb-4" size={40} />
                            <p className="text-sm font-medium animate-pulse text-slate-600">
                                Préparation de votre emploi du temps...
                            </p>
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-white dark:bg-gray-900">
                            <div className="p-4 bg-red-50 dark:bg-red-900/10 rounded-full mb-4">
                                <AlertCircle className="h-10 w-10 text-red-500" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                                Une erreur est survenue
                            </h3>
                            <p className="text-slate-500 max-w-md mb-6">{error}</p>
                            <Button onClick={refresh} variant="outline" className="gap-2">
                                <Loader2 size={16} /> Réessayer
                            </Button>
                        </div>
                    ) : pdfUrl ? (
                        <iframe
                            src={`${pdfUrl}#view=FitH&toolbar=1`}
                            className="w-full h-full border-none bg-white"
                            title={`Emploi du temps - ${studentName}`}
                        />
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400">
                            <FileText size={48} strokeWidth={1} className="mb-2" />
                            <p>Aucun document disponible.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}