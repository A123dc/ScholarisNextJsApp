"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronRight, User, Mail, Eye } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { TeacherTimesheet } from "@/types/teacherTimesheetTypes";
import { TeacherWeekInnerCards } from "./TeacherWeekInnerCards";
import { DialogViewDetailModal } from "../Modal/DialogViewDetailModal";

interface TeacherMainCardsProps {
    uCode: string;
    weeksMap: Map<number, TeacherTimesheet[]>;
    isTeacherExpanded: boolean;
    onToggleTeacher: (uCode: string) => void;
    expandedWeeks: Set<string>;
    onToggleWeek: (weekKey: string) => void;
    refresh: () => void; // Added refresh prop
}

export function TeacherMainCards({
    uCode,
    weeksMap,
    isTeacherExpanded,
    onToggleTeacher,
    expandedWeeks,
    onToggleWeek,
    refresh
}: TeacherMainCardsProps) {
    // 1. Modal State
    const [viewModalOpen, setViewModalOpen] = useState(false);
    const [selectedTimesheetCode, setSelectedTimesheetCode] = useState<string | null>(null);

    // Get teacher info from the first available timesheet
    const allWeeks = Array.from(weeksMap.entries()).sort((a, b) => b[0] - a[0]);
    const firstTs = allWeeks[0][1][0];
    const fullName = `${firstTs.user_first_name} ${firstTs.user_last_name}`;

    // 2. Handlers
    const handleOpenViewModal = (e: React.MouseEvent, code: string) => {
        e.stopPropagation(); // Prevents the Teacher Card from collapsing/expanding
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
                open={isTeacherExpanded} 
                onOpenChange={() => onToggleTeacher(uCode)}
            >
                <Card className="border-l-4 border-l-blue-500 shadow-sm overflow-hidden p-0">
                    <CollapsibleTrigger asChild className="w-full text-left p-4 hover:bg-slate-50 transition-colors border-b group">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div>
                                    {isTeacherExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                </div>

                                <div className="flex items-center gap-4">
                                    <div className="p-2 bg-blue-50 rounded-lg">
                                        <User className="h-5 w-5 text-blue-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-medium">{fullName}</h3>
                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <Mail className="h-3 w-3" />
                                            <span>{firstTs.user_email}</span>
                                            <span className="mx-1">-</span>
                                            <span>{weeksMap.size} semaine(s)</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* 3. View Button */}
                            {/* <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => handleOpenViewModal(e, firstTs.timesheet_code)}
                            >
                                <Eye className="h-4 w-4 mr-2" />
                                Voir Détails
                            </Button> */}
                        </div>
                    </CollapsibleTrigger>

                    <CollapsibleContent className="p-0">
                        <CardContent className="ml-3 p-0">
                            {allWeeks.map(([weekNum, timesheets]) => (
                                <TeacherWeekInnerCards
                                    key={weekNum}
                                    weekNum={weekNum}
                                    uCode={uCode}
                                    timesheets={timesheets}
                                    isExpanded={expandedWeeks.has(`${uCode}-${weekNum}`)}
                                    onToggle={onToggleWeek}
                                    refresh={refresh}
                                />
                            ))}
                        </CardContent>
                    </CollapsibleContent>
                </Card>
            </Collapsible>

            {/* 4. Modal Component */}
            <DialogViewDetailModal 
                isOpen={viewModalOpen}
                onClose={handleCloseViewModal}
                timesheetCode={selectedTimesheetCode}
            />
        </>
    );
}