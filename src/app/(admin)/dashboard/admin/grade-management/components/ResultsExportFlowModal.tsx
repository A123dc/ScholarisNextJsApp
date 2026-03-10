'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { FileText, ChevronRight, Filter, BookOpen, Calendar } from 'lucide-react';
import { Combobox } from "@/components/ui/Combobox";

// Import your viewers
import DialogModuleResultsViewerModal from './DialogModuleResultsViewerModalProps';
import DialogCourseUnitResultsViewerModal from './DialogCourseUnitResultsViewerModal';

// Types
import { ICurriculumDetail } from "@/types/programTypes";
import { IGetAcademicYearsSchedulesForCurriculum } from "@/types/planificationType";

interface ResultsExportFlowModalProps {
    isOpen: boolean;
    onClose: () => void;
    curriculumList: ICurriculumDetail[];
    scheduleList: IGetAcademicYearsSchedulesForCurriculum[];
    onCurriculumChange: (code: string) => void;
    isLoadingSchedules: boolean;
}

type ReportType = 'module' | 'course_unit';
type FlowStep = 'SELECT_TYPE' | 'SELECT_FILTERS' | 'VIEWER';

export default function ResultsExportFlowModal({
    isOpen,
    onClose,
    curriculumList,
    scheduleList,
    onCurriculumChange,
    isLoadingSchedules
}: ResultsExportFlowModalProps) {

    const [step, setStep] = useState<FlowStep>('SELECT_TYPE');
    const [reportType, setReportType] = useState<ReportType | "">("");
    const [selectedCurriculum, setSelectedCurriculum] = useState<string>("");
    const [selectedSchedule, setSelectedSchedule] = useState<string>("");

    const handleClose = () => {
        setStep('SELECT_TYPE');
        setReportType("");
        setSelectedCurriculum("");
        setSelectedSchedule("");
        onClose();
    };

    const handleNextStep = () => {
        if (step === 'SELECT_TYPE' && reportType) setStep('SELECT_FILTERS');
        else if (step === 'SELECT_FILTERS' && selectedCurriculum && selectedSchedule) setStep('VIEWER');
    };

    const handleBackStep = () => {
        if (step === 'SELECT_FILTERS') setStep('SELECT_TYPE');
    };

    return (
        <>
            {/* MODAL 1: SELECT TYPE */}
            <Dialog open={isOpen && step === 'SELECT_TYPE'} onOpenChange={handleClose}>
                <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
                    <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                        <DialogTitle className="text-left text-2xl font-bold text-slate-900">Type de Document</DialogTitle>
                        <DialogDescription className="text-left text-sm text-slate-500 mt-1">
                            Choisissez le format d'exportation des résultats.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
                        <Select onValueChange={(value) => setReportType(value as ReportType)} value={reportType}>
                            <SelectTrigger className="w-full h-12">
                                <SelectValue placeholder="Choisir le format" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="module">Résultats par Module (Global)</SelectItem>
                                <SelectItem value="course_unit">Résultats par UE (Détaillé)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
                        <div className="flex items-center space-x-3 justify-end">
                            <Button
                                variant="outline"
                                onClick={handleClose}
                                type="button"
                            >
                                Annuler
                            </Button>
                            <Button
                                disabled={!reportType}
                                onClick={handleNextStep}
                                variant="info"
                                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
                            >
                                Suivant <ChevronRight className="ml-2 h-4 w-4" />
                            </Button>
                        </div>
                    </DialogFooter>
                </DialogContent>
            </Dialog>


            {/* MODAL 2: SELECT FILTERS */}
            <Dialog open={isOpen && step === 'SELECT_FILTERS'} onOpenChange={handleClose}>
                <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
                    <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                        <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                            Configuration des Filtres
                        </DialogTitle>
                        <DialogDescription className="text-left text-sm text-slate-500 mt-1">
                            Précisez le curriculum et la période pour le rapport {reportType === 'module' ? 'Global' : 'Détaillé'}.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium flex items-center gap-2"><BookOpen className="w-4 h-4" /> Curriculum</label>
                            <Combobox
                                options={curriculumList.map((c) => ({ value: c.curriculum_code, label: c.curriculum_name }))}
                                value={selectedCurriculum}
                                onChange={(val) => {
                                    setSelectedCurriculum(val);
                                    onCurriculumChange(val);
                                }}
                                placeholder="Choisir une filière"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium flex items-center gap-2"><Calendar className="w-4 h-4" /> Trimestre / Semestre</label>
                            <Combobox
                                options={scheduleList.map((s) => ({ value: s.schedule_code, label: s.sequence_name }))}
                                value={selectedSchedule}
                                onChange={setSelectedSchedule}
                                disabled={!selectedCurriculum || isLoadingSchedules}
                                placeholder={isLoadingSchedules ? "Chargement..." : "Choisir une période"}
                            />
                        </div>
                    </div>

                    <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
                        <div className="flex items-center space-x-3 justify-end">
                            <Button
                                variant="outline"
                                onClick={handleBackStep}
                            >
                                Retour
                            </Button>
                            <Button
                                disabled={!selectedCurriculum || !selectedSchedule}
                                onClick={handleNextStep}
                                variant="info"
                                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
                            >
                                Générer le PDF <ChevronRight className="ml-2 h-4 w-4" />
                            </Button>
                        </div>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* MODAL 3: VIEWER */}
            <DialogModuleResultsViewerModal
                isOpen={isOpen && step === 'VIEWER' && reportType === 'module'}
                onClose={() => setStep('SELECT_FILTERS')}
                curriculumCode={selectedCurriculum}
                evaluation={{ schedule_code: selectedSchedule, title: "Rapport de Module" } as any}
            />

            <DialogCourseUnitResultsViewerModal
                isOpen={isOpen && step === 'VIEWER' && reportType === 'course_unit'}
                onClose={() => setStep('SELECT_FILTERS')}
                curriculumCode={selectedCurriculum}
                evaluation={{ schedule_code: selectedSchedule, title: "Rapport par UE" } as any}
            />
        </>
    );
}