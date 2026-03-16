"use client";

import React from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Clock, MapPin, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { IDailySchedule } from "@/types/dashboardType";

interface TeacherTimetableModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    data: IDailySchedule[] | undefined;
    teacherName: string | undefined;
}

export function TeacherTimetableModal({
    open,
    onOpenChange,
    data,
    teacherName,
}: TeacherTimetableModalProps) {

    const columns: TableColumn<IDailySchedule>[] = [
        {
            key: "class_name",
            label: "Classe",
            priority: "medium",
            render: (value) => (
                <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                    <span className="text-xs text-slate-500 ml-6">{value}</span>
                </div>
            ),
        },
        {
            key: "subject",
            label: "Matière",
            priority: "high",
            render: (value, row) => (
                <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-slate-400" />
                        <span className="font-bold text-slate-900">{value}</span>
                    </div>
                </div>
            ),
        },
         {
            key: "start_time",
            label: "Horaire",
            priority: "medium",
            render: (_, row) => (
                <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                    <Clock className="w-4 h-4 text-blue-500" />
                    <span>{row.start_time} - {row.end_time}</span>
                </div>
            ),
        },
    ];

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="md:max-w-3xl h-fit max-h-[90vh] p-0 gap-0 overflow-hidden flex flex-col border-none shadow-2xl">
                    <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                    <DialogTitle className="text-2xl font-bold text-slate-900 tracking-tight">
                        Emploi du Temps
                    </DialogTitle>
                    <DialogDescription className="text-sm text-slate-500 mt-1">
                        Planning quotidien pour <span className="font-semibold text-slate-700">{teacherName || "l'enseignant"}</span>
                    </DialogDescription>
                </DialogHeader>

                <div className="p-6 overflow-y-auto flex-1 ">
                        <ResponsiveTable
                            columns={columns}
                            data={data || []}
                            keyField="id"
                            isLoading={false}
                        />
                </div>

                <DialogFooter className="p-4 border-t border-slate-200 bg-slate-50 flex-shrink-0">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        Fermer
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}