"use client";

import React, { useState, useEffect } from "react";
import { User, ChevronDown, ChevronRight, Clock, CheckCircle, XCircle } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import Badge from "@/components/custom-ui/Badge";
import { TimesheetTable } from "../TimesheetTable";
import { TeacherTimesheet } from "@/types/teacherTimesheetTypes";
import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import { timesheet_statuses } from "@/constant";
import { updateTimesheetStatus } from "@/actions/teacherTimesheetAction";
import { showToast } from "@/components/ui/showToast";


interface UserTimesheetCardsProps {
    uCode: string;
    weekNum: number;
    timesheets: TeacherTimesheet[];
    isExpanded: boolean;
    onToggle: (tKey: string) => void;
    refresh: () => void;
}

export function UserTimesheetInnerCards({
    uCode,
    weekNum,
    timesheets,
    isExpanded,
    onToggle,
    refresh
}: UserTimesheetCardsProps) {

    // 2. Initialize local state from the initial props
    const [localStatus, setLocalStatus] = useState(timesheets[0].status_code);

    // 3. Keep local state in sync if props change from outside (e.g., a filter)
    useEffect(() => {
        setLocalStatus(timesheets[0].status_code);
    }, [timesheets]);

    // Dialog State
    const [confirmConfig, setConfirmConfig] = useState<{
        isOpen: boolean;
        status: timesheet_statuses | null;
        isLoading: boolean;
    }>({
        isOpen: false,
        status: null,
        isLoading: false,
    });

    const tKey = `${weekNum}-${uCode}`;
    const firstTs = timesheets[0];
    const name = `${firstTs.user_first_name} ${firstTs.user_last_name}`;
    const email = firstTs.user_email;
    // 4. Use localStatus instead of firstTs.status_code
    const status = localStatus;

    const totalHr = (
        timesheets.reduce((acc, curr) => acc + curr.total_minutes, 0) / 60
    ).toFixed(1);

    const allEntries = timesheets.flatMap((ts) => ts.entries || []);
    // Helper to determine if status allows Approve/Reject/Edit
    // Only allow if status is DRAFT or SUBMITTED
    // 5. This will now re-calculate instantly when localStatus changes
    const canAction = status === "DRAFT" || status === "SUBMITTED";

    // Handle Status Update
    const handleConfirmStatus = async () => {
        // 1. Check that a status exists in state
        if (!confirmConfig.status) return;

        setConfirmConfig(prev => ({ ...prev, isLoading: true }));

        try {
            // 2. Pass the code AND the selected status from state to the action
            const updatePromises = timesheets.map(ts =>
                updateTimesheetStatus(ts.timesheet_code, confirmConfig.status!)
            );

            // 3. Wait for all requests to finish
            await Promise.all(updatePromises);
            // 2. SUCCESS: Manually update local state so UI reacts IMMEDIATELY
            setLocalStatus(confirmConfig.status);

            showToast({
                variant: "success-solid",
                message: "Statut mis à jour",
                description: `Le relevé a été marqué comme ${confirmConfig.status === timesheet_statuses.APPROVED ? 'approuvé' : 'rejeté'}.`
            });

            // 3. Close dialog and refresh background data
            setConfirmConfig({ isOpen: false, status: null, isLoading: false });
            refresh();
        } catch (error) {
            console.log("error", error);
            showToast({
                variant: "error-solid",
                message: "Erreur lors de la mise à jour",
                description: "Une erreur est survenue lors du traitement des relevés."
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
                onOpenChange={() => onToggle(tKey)}
                className="w-full"
            >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between w-full p-1 bg-gray-50 rounded-lg hover:bg-gray-100 mb-3 gap-2 transition-colors">
                    <CollapsibleTrigger className="flex items-center justify-between w-full md:w-auto">
                        <div className="flex gap-2 items-center">
                            <div>
                                {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                            </div>
                            <User className="h-4 w-4 text-blue-600" />
                            <div className="flex flex-col items-start leading-tight">
                                <span className="text-sm font-medium">{name}</span>
                                <span className="text-sm text-slate-500">{email}</span>
                            </div>
                        </div>
                    </CollapsibleTrigger>

                    <div className="flex items-center gap-4 pr-2">
                        {/* Status Action Buttons */}
                        <div className="flex gap-1 border-r pr-3 border-slate-200">
                            <Button
                                variant="success"
                                size="sm"
                                disabled={!canAction}
                                // className={`h-8 text-green-600 hover:text-green-700 hover:bg-green-50 ${!canAction && 'opacity-50 cursor-not-allowed'}`}
                                onClick={(e) => { e.stopPropagation(); openConfirm(timesheet_statuses.APPROVED); }}
                            >
                                <CheckCircle className="w-4 h-4 mr-1" /> Approuver
                            </Button>
                            <Button
                                variant="danger"
                                size="sm"
                                disabled={!canAction}
                                // className={`h-8 text-red-600 hover:text-red-700 hover:bg-red-50 ${!canAction && 'opacity-50 cursor-not-allowed'}`}
                                onClick={(e) => { e.stopPropagation(); openConfirm(timesheet_statuses.REJECTED); }}
                            >
                                <XCircle className="w-4 h-4 mr-1" /> Rejeter
                            </Button>
                        </div>

                        <div className="flex items-center gap-2">
                            <Badge
                                value={status}
                                label={status}
                                size="xs"
                            />
                            <Badge variant="info" icon={Clock} label={`${totalHr}h`} size="xs" />
                        </div>
                    </div>
                </div>

                <CollapsibleContent className="mt-2 ml-3 pb-4">
                    <TimesheetTable
                        entries={allEntries}
                        currentStatus={status}
                        refresh={refresh} />
                </CollapsibleContent>
            </Collapsible>

            {/* Confirmation Dialog */}
            <ConfirmActionDialog
                open={confirmConfig.isOpen}
                onOpenChange={(open) => setConfirmConfig(prev => ({ ...prev, isOpen: open }))}
                onConfirm={handleConfirmStatus}
                loading={confirmConfig.isLoading}
                title={confirmConfig.status === timesheet_statuses.APPROVED ? "Approuver le relevé" : "Rejeter le relevé"}
                description={`Êtes-vous sûr de vouloir ${confirmConfig.status === timesheet_statuses.APPROVED ? 'approuver' : 'rejeter'} les heures de ${name} pour la semaine ${weekNum} ?`}
                variant={confirmConfig.status === timesheet_statuses.APPROVED ? "success" : "danger"}
                confirmLabel={confirmConfig.status === timesheet_statuses.APPROVED ? "Confirmer l'approbation" : "Confirmer le rejet"}
            />
        </>
    );
}