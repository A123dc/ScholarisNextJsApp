"use client";

import React, { useState, useEffect } from "react";
import { Calendar, ChevronDown, ChevronRight, Clock, CheckCircle, XCircle } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import Badge from "@/components/custom-ui/Badge";
import { TimesheetTable } from "../TimesheetTable";
import { TeacherTimesheet } from "@/types/teacherTimesheetTypes";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import { timesheet_statuses } from "@/constant";
import { updateTimesheetStatus } from "@/actions/teacherTimesheetAction";
import { showToast } from "@/components/ui/showToast";

interface TeacherWeekInnerCardsProps {
    weekNum: number;
    uCode: string;
    timesheets: TeacherTimesheet[];
    isExpanded: boolean;
    onToggle: (wKey: string) => void;
    refresh: () => void; // Added refresh to props
}

export function TeacherWeekInnerCards({
    weekNum,
    uCode,
    timesheets,
    isExpanded,
    onToggle,
    refresh
}: TeacherWeekInnerCardsProps) {
    // 1. Initialize local state from props
    const [localStatus, setLocalStatus] = useState(timesheets[0].status_code);

    // 2. Sync local state if timesheets change externally
    useEffect(() => {
        setLocalStatus(timesheets[0].status_code);
    }, [timesheets]);

    // 3. Dialog State
    const [confirmConfig, setConfirmConfig] = useState<{
        isOpen: boolean;
        status: timesheet_statuses | null;
        isLoading: boolean;
    }>({
        isOpen: false,
        status: null,
        isLoading: false,
    });

    const wKey = `${uCode}-${weekNum}`;
    const status = localStatus;
    
    const totalHr = (
        timesheets.reduce((acc, curr) => acc + curr.total_minutes, 0) / 60
    ).toFixed(1);

    const allEntries = timesheets.flatMap((ts) => ts.entries || []);

    // 4. Permission logic (matches your user cards)
    const canAction = status === "DRAFT" || status === "SUBMITTED";

    // 5. Action Handler
    const handleConfirmStatus = async () => {
        if (!confirmConfig.status) return;

        setConfirmConfig(prev => ({ ...prev, isLoading: true }));

        try {
            // Update all timesheets associated with this week
            const updatePromises = timesheets.map(ts =>
                updateTimesheetStatus(ts.timesheet_code, confirmConfig.status!)
            );

            await Promise.all(updatePromises);
            
            // Update UI immediately
            setLocalStatus(confirmConfig.status);

            showToast({
                variant: "success-solid",
                message: "Statut mis à jour",
                description: `La semaine ${weekNum} a été marquée comme ${confirmConfig.status === timesheet_statuses.APPROVED ? 'approuvée' : 'rejetée'}.`
            });

            setConfirmConfig({ isOpen: false, status: null, isLoading: false });
            refresh();
        } catch (error) {
            console.log("Error", error);
            showToast({
                variant: "error-solid",
                message: "Erreur lors de la mise à jour",
                description: "Une erreur est survenue lors du traitement."
            });
            setConfirmConfig(prev => ({ ...prev, isLoading: false }));
        }
    };

    const openConfirm = (status: timesheet_statuses) => {
        setConfirmConfig({ isOpen: true, status, isLoading: false });
    };

    return (
        <>
            <Collapsible
                open={isExpanded}
                onOpenChange={() => onToggle(wKey)}
                className="w-full"
            >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between w-full p-2 bg-gray-50 rounded-lg hover:bg-gray-100 mb-3 gap-2 transition-colors">
                    <CollapsibleTrigger className="flex items-center justify-between w-full md:w-auto">
                        <div className="flex gap-2 items-center">
                            <div className="pl-1">
                                {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                            </div>
                            <Calendar className="h-4 w-4 text-blue-600" />
                            <span className="text-sm font-medium">Semaine {weekNum}</span>
                        </div>
                    </CollapsibleTrigger>

                    <div className="flex items-center gap-4 pr-2">
                        {/* 6. Action Buttons Container */}
                        <div className="flex gap-1 border-r pr-3 border-slate-200">
                            <Button
                                variant="success"
                                size="sm"
                                disabled={!canAction}
                                onClick={(e) => { 
                                    e.stopPropagation(); 
                                    openConfirm(timesheet_statuses.APPROVED); 
                                }}
                            >
                                <CheckCircle className="w-3 h-3 mr-1" /> Approuver
                            </Button>
                            <Button
                                variant="danger"
                                size="sm"
                                disabled={!canAction}
                                onClick={(e) => { 
                                    e.stopPropagation(); 
                                    openConfirm(timesheet_statuses.REJECTED); 
                                }}
                            >
                                <XCircle className="w-3 h-3 mr-1" /> Rejeter
                            </Button>
                        </div>

                        <div className="flex items-center gap-2">
                            <Badge
                                value={status}
                                label={status}
                                size="xs"
                            />
                            <Badge
                                variant="info"
                                icon={Clock}
                                label={`${totalHr}h`}
                                description="Total"
                                size="xs"
                            />
                        </div>
                    </div>
                </div>

                <CollapsibleContent className="mt-2 ml-7 pb-4">
                    <TimesheetTable 
                        entries={allEntries}
                        currentStatus={status}
                        refresh={refresh}
                     />
                </CollapsibleContent>
            </Collapsible>

            {/* 7. Confirmation Dialog */}
            <ConfirmActionDialog
                open={confirmConfig.isOpen}
                onOpenChange={(open) => setConfirmConfig(prev => ({ ...prev, isOpen: open }))}
                onConfirm={handleConfirmStatus}
                loading={confirmConfig.isLoading}
                title={confirmConfig.status === timesheet_statuses.APPROVED ? "Approuver la semaine" : "Rejeter la semaine"}
                description={`Voulez-vous ${confirmConfig.status === timesheet_statuses.APPROVED ? 'approuver' : 'rejeter'} toutes les heures de la semaine ${weekNum} ?`}
                variant={confirmConfig.status === timesheet_statuses.APPROVED ? "success" : "danger"}
                confirmLabel={confirmConfig.status === timesheet_statuses.APPROVED ? "Confirmer l'approbation" : "Confirmer le rejet"}
            />
        </>
    );
}