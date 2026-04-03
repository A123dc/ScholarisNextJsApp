"use client"

import React from 'react';
import { Button } from '@/components/ui/button';
import { useStudentInternshipReport } from '@/hooks/feature/plannification-area/useplanningInternshipArea';
import { IInternshipPlanningBody } from '@/types/plannificationInternshipAreasTypes';
import { AlertCircle, Loader2, X} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export interface DialogStudentInternshipModalViewerProps {
    isOpen: boolean;
    onClose: () => void;
    data: IInternshipPlanningBody; 
}

const DialogStudentInternshipModalViewer = ({ isOpen, onClose, data }: DialogStudentInternshipModalViewerProps) => {
    // Extract placementCode from the first assignment to fetch the PDF
    const placementCode = data.assignment?.[0]?.internship_placement_code;

    const { pdfUrl, isLoading, error, refresh } = useStudentInternshipReport(placementCode, "fr");

    if (!isOpen) return null;

    return (
       <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
           <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl w-full max-w-5xl h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b">
                    <div>
                        <h2 className="text-lg font-semibold flex items-center gap-2">
                            Détails du Stage <Badge variant="secondary">{data.internship.internship_type_code}</Badge>
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {data.curriculum.curriculum_name} ({data.academic_year.label})
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                     <div className="flex-1 bg-gray-100 dark:bg-gray-800 relative overflow-hidden">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center h-full bg-white dark:bg-gray-900">
                                <Loader2 className="animate-spin text-primary mb-2" size={32} />
                                <p className="text-sm font-medium">Chargement de la convention...</p>
                            </div>
                        ) : error ? (
                            <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-white dark:bg-gray-900">
                                <AlertCircle className="h-10 w-10 text-destructive mb-3" />
                                <p className="text-sm text-destructive font-medium mb-4">{error}</p>
                                <Button variant="outline" onClick={() => refresh()}>Réessayer</Button>
                            </div>
                        ) : pdfUrl ? (
                            <iframe 
                                src={`${pdfUrl}#toolbar=1&view=FitH`} 
                                className="w-full h-full border-none shadow-inner" 
                                title="Convention de Stage"
                            />
                        ) : (
                            <div className="flex items-center justify-center h-full text-muted-foreground italic">
                                Document non disponible
                            </div>
                        )}
                    </div>
                </div>
            </div>
    );
}

export default DialogStudentInternshipModalViewer;