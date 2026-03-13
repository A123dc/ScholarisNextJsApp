"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronRight, Calendar, Eye } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { TeacherTimesheet } from "@/types/teacherTimesheetTypes";
import { UserTimesheetInnerCards } from "./UserTimesheetInnerCards";
import { DialogViewDetailModal } from "../Modal/DialogViewDetailModal";

interface UserTimesheetMainCardsProps {
    weekNum: number;
    teachersMap: Map<string, TeacherTimesheet[]>;
    isWeekExpanded: boolean;
    onToggleWeek: (week: number) => void;
    expandedTeachers: Set<string>;
    onToggleTeacher: (teacherKey: string) => void;
    refresh: () => void;
}

export function UserTimesheetMainCards({
    weekNum,
    teachersMap,
    isWeekExpanded,
    onToggleWeek,
    expandedTeachers,
    onToggleTeacher,
    refresh,
}: UserTimesheetMainCardsProps) {
    const [viewModalOpen, setViewModalOpen] = useState(false);
    const [selectedTimesheetCode, setSelectedTimesheetCode] = useState<string | null>(null);

    // This finds the first timesheet code available for this week to preview
    // If you need a specific one, you might need to change how this is selected
    const firstTimesheetCode = Array.from(teachersMap.values())[0]?.[0]?.timesheet_code;

    const handleOpenViewModal = (e: React.MouseEvent, code: string) => {
        e.stopPropagation(); 
        setSelectedTimesheetCode(code);
        setViewModalOpen(true);
    };

    const handleCloseViewModal = () => {
        setViewModalOpen(false);
        setSelectedTimesheetCode(null);
    };

    return (
        <>
            <Collapsible 
                open={isWeekExpanded} 
                onOpenChange={() => onToggleWeek(weekNum)}
            >
                <Card className="border-l-4 border-l-blue-500 shadow-sm overflow-hidden p-0">
                    <CollapsibleTrigger asChild className="group w-full text-left p-4 hover:bg-slate-50 transition-colors border-b">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div>
                                    {isWeekExpanded ? <ChevronDown className="h-4 w-4 text-slate-400" /> : <ChevronRight className="h-4 w-4 text-slate-400" />}
                                </div>

                                <div className="flex items-center gap-4">
                                    <div className="p-2 bg-blue-50 rounded-lg">
                                        <Calendar className="h-5 w-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-medium text-slate-900">Semaine {weekNum}</h3>
                                        <p className="text-sm text-slate-500">
                                            {teachersMap.size} enseignant(s)
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {firstTimesheetCode && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={(e) => handleOpenViewModal(e, firstTimesheetCode)}
                                >
                                    <Eye className="h-4 w-4" />
                                    Voir Détails
                                </Button>
                            )}
                        </div>
                    </CollapsibleTrigger>

                    <CollapsibleContent className="p-0">
                        <CardContent className="p-0">
                            {Array.from(teachersMap.entries()).map(([uCode, timesheets]) => (
                                <UserTimesheetInnerCards             
                                    key={uCode}
                                    uCode={uCode}
                                    weekNum={weekNum}
                                    timesheets={timesheets}
                                    isExpanded={expandedTeachers.has(`${weekNum}-${uCode}`)}
                                    onToggle={onToggleTeacher}
                                    refresh={refresh}
                                />
                            ))}
                        </CardContent>
                    </CollapsibleContent>
                </Card>
            </Collapsible>

            <DialogViewDetailModal 
                isOpen={viewModalOpen}
                onClose={handleCloseViewModal}
                timesheetCode={selectedTimesheetCode}
            />
        </>
    );
}