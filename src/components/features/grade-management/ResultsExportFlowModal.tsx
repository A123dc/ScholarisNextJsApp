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
import { ChevronRight} from 'lucide-react';
import { Combobox } from "@/components/ui/Combobox";

// Import your viewers
import DialogModuleResultsViewerModal from './modal/DialogModuleResultsViewerModalProps';
import DialogCourseUnitResultsViewerModal from './modal/DialogCourseUnitResultsViewerModal';

// Types
import { ICurriculumDetail } from "@/types/programTypes";
import { IGetAcademicYearsSchedulesForCurriculum } from "@/types/planificationType";
import { IEvaluationDetail } from '@/types/examTypes';

interface ResultsExportFlowModalProps {
    isOpen: boolean;
    onClose: () => void;
    curriculumList: ICurriculumDetail[];
    scheduleList: IGetAcademicYearsSchedulesForCurriculum[];
    onCurriculumChange: (code: string) => void;
    isLoadingSchedules: boolean;
}

type ReportType = 'module' | 'course_unit';

export default function ResultsExportFlowModal({
    isOpen,
    onClose,
    curriculumList,
    scheduleList,
    onCurriculumChange,
    isLoadingSchedules
}: ResultsExportFlowModalProps) {

    const [reportType, setReportType] = useState<ReportType | "">("");
    const [selectedCurriculum, setSelectedCurriculum] = useState<string>("");
    const [selectedSchedule, setSelectedSchedule] = useState<string>("");
    const [isViewerOpen, setIsViewerOpen] = useState(false);

    const handleClose = () => {
        setReportType("");
        setSelectedCurriculum("");
        setSelectedSchedule("");
        setIsViewerOpen(false);
        onClose();
    };

    const handleGenerate = () => {
        if (reportType && selectedCurriculum && selectedSchedule) {
            setIsViewerOpen(true);
        }
    };

    return (
        <>
            <Dialog open={isOpen && !isViewerOpen} onOpenChange={handleClose}>
                <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
                    <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                        <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                            Exportation des Résultats
                        </DialogTitle>
                        <DialogDescription className="text-left text-sm text-slate-500 mt-1">
                            Configurez votre rapport en sélectionnant le type et les filières correspondantes.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="p-6 space-y-6 overflow-y-auto">
                        {/* 1. SELECT TYPE */}
                        <div className="space-y-2">
                            <label className="font-medium flex items-center gap-2">
                                Type de Document
                            </label>
                            <Select
                                onValueChange={(value) => {
                                    setReportType(value as ReportType);
                                    // Reset child fields if type changes
                                    setSelectedCurriculum("");
                                    setSelectedSchedule("");
                                }}
                                value={reportType}
                            >
                                <SelectTrigger className="w-full h-11">
                                    <SelectValue placeholder="Choisir le format d'export" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="module">Résultats par Module</SelectItem>
                                    <SelectItem value="course_unit">Résultats par UE (Unité d&apos;Enseignement)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* 2. SELECT CURRICULUM - Disabled until Step 1 is done */}
                        <div className={`space-y-2 transition-opacity duration-200 ${!reportType ? 'opacity-50' : 'opacity-100'}`}>
                            <label className="font-medium flex items-center gap-2">
                                Curriculum
                            </label>
                            <Combobox
                                options={curriculumList.map((c) => ({ value: c.curriculum_code, label: c.curriculum_name }))}
                                value={selectedCurriculum}
                                onChange={(val) => {
                                    setSelectedCurriculum(val);
                                    setSelectedSchedule(""); // Reset schedule
                                    onCurriculumChange(val);
                                }}
                                disabled={!reportType}
                                placeholder={!reportType ? "Sélectionnez d'abord un type" : "Choisir une filière"}
                            />
                        </div>

                        {/* 3. SELECT SCHEDULE - Disabled until Step 2 is done */}
                        <div className={`space-y-2 transition-opacity duration-200 ${!selectedCurriculum ? 'opacity-50' : 'opacity-100'}`}>
                            <label className="font-medium flex items-center gap-2">
                                Période Académique
                            </label>
                            <Combobox
                                options={scheduleList.map((s) => ({ value: s.schedule_code, label: s.sequence_name }))}
                                value={selectedSchedule}
                                onChange={setSelectedSchedule}
                                disabled={!selectedCurriculum || isLoadingSchedules}
                                placeholder={
                                    !selectedCurriculum
                                        ? "Sélectionnez d'abord un curriculum"
                                        : isLoadingSchedules ? "Chargement des périodes..." : "Choisir un trimestre / semestre"
                                }
                            />
                        </div>
                    </div>

                    <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
                        <div className="flex items-center space-x-3 justify-end">
                            <Button variant="outline" onClick={handleClose} type="button">
                                Annuler
                            </Button>
                            <Button
                                disabled={!reportType || !selectedCurriculum || !selectedSchedule}
                                onClick={handleGenerate}
                                variant="info"
                                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
                            >
                                Générer le PDF <ChevronRight className="ml-2 h-4 w-4" />
                            </Button>
                        </div>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* VIEWERS - Triggered when isViewerOpen is true */}
            <DialogModuleResultsViewerModal
                isOpen={isViewerOpen && reportType === 'module'}
                onClose={() => setIsViewerOpen(false)}
                curriculumCode={selectedCurriculum}
                evaluation={{
                    schedule_code: selectedSchedule,
                    title: "Rapport de Module"
                } as IEvaluationDetail}
            />

            <DialogCourseUnitResultsViewerModal
                isOpen={isViewerOpen && reportType === 'course_unit'}
                onClose={() => setIsViewerOpen(false)}
                curriculumCode={selectedCurriculum}
                evaluation={{
                    schedule_code: selectedSchedule,
                    title: "Rapport par UE"
                } as IEvaluationDetail}
            />
        </>
    );
}