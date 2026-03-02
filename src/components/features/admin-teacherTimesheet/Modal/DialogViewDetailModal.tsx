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
import { Button } from "@/components/ui/button";
import {
    Calendar,
    FileText,
    Loader2,
    XCircle,
    Clock,
    BookOpen,
    Quote,
    UserCircle,
    Timer
} from "lucide-react";
import { useAdminTeacherTimesheetDetail } from "@/hooks/feature/teacher-timesheet/useTeacherTimesheetData";
import { Badge } from "@/components/ui/badge";
import CompactContentLayout from "@/layout/CompactContentLayout";
import InfoCard from "@/layout/InfoCard";

interface DialogViewDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    timesheetCode: string | null;
}

export function DialogViewDetailModal({
    isOpen,
    onClose,
    timesheetCode,
}: DialogViewDetailModalProps) {
    const { timesheets, isLoading, error } = useAdminTeacherTimesheetDetail(timesheetCode || "");

    const detail = timesheets.length > 0 ? timesheets[0] : null;
    const entries = detail?.entries || [];

    const formatTime = (isoString: string) => {
        if (!isoString) return "--:--";
        return new Date(isoString).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            weekday: 'short',
            day: 'numeric',
            month: 'long',
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
                <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 rounded-xl shadow-sm">
                            <FileText className="w-6 h-6 text-blue-700" />
                        </div>
                        <div className="flex flex-col text-left">
                            <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                                Détails des activités
                            </DialogTitle>
                            <DialogDescription className="mt-1.5 flex items-center gap-2">
                                <UserCircle className="w-3.5 h-3.5" />
                                <span className="text-sm">
                                    Enseignant: {detail ? `${detail.user_first_name} ${detail.user_last_name}` : '...'}
                                </span>
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {/* overflow-y-auto and flex-1 are the keys here */}
                <div className="p-4 sm:p-6 space-y-6 overflow-y-auto flex-1 bg-slate-50/30">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-3">
                            <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
                            <p className="text-sm font-medium text-slate-500">Chargement...</p>
                        </div>
                    ) : error ? (
                        <div className="py-12 text-center bg-red-50 rounded-xl border border-red-100">
                            <XCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
                            <p className="text-sm text-red-600 font-semibold">{error}</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {entries.length > 0 ? (
                                entries.map((entry) => (
                                    <CompactContentLayout
                                        key={entry.entry_code}
                                        title={formatDate(entry.entry_date)}
                                        icon={<Calendar className="w-4 h-4 text-blue-600" />}
                                        actions={
                                            <Badge variant="outline">
                                                {entry.activity_type}
                                            </Badge>
                                        }
                                        cardClassName="shadow-sm border-slate-200"
                                    >
                                        <div className="space-y-4 pt-1">
                                            <div className="flex items-start gap-3">
                                                <div className="-mt-0.5 p-1.5 bg-slate-100 rounded-md">
                                                    <BookOpen className="w-4 h-4 text-slate-500" />
                                                </div>
                                                <div>
                                                    <h4 className=" leading-tight">
                                                        {entry.activity_title}
                                                    </h4>
                                                    {entry.activity_details && (
                                                        <p className="mt-1.5 text-sm leading-relaxed">
                                                            {entry.activity_details}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                <InfoCard
                                                    compact
                                                    variant="info"
                                                    icon={Clock}
                                                    title="Horaires"
                                                    value={`${formatTime(entry.start_time)} — ${formatTime(entry.end_time)}`}
                                                />
                                                <InfoCard
                                                    compact
                                                    variant="purple"
                                                    icon={Timer}
                                                    title="Durée Totale"
                                                    value={`${Math.round(entry.duration_minutes)} minutes`}
                                                />
                                            </div>

                                            {entry.notes && (
                                                <InfoCard
                                                    compact
                                                    quote
                                                    variant="warning"
                                                    title="Observations"
                                                    value={entry.notes}
                                                />
                                            )}
                                        </div>
                                    </CompactContentLayout>
                                ))
                            ) : (
                                <div className="py-20 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-white/50">
                                    <FileText className="w-10 h-10 text-slate-200 mx-auto mb-4" />
                                    <p className="text-slate-400 font-medium">Aucune entrée enregistrée.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* FOOTER - shrink-0 ensures it stays at the bottom */}
                <DialogFooter className="p-6 border-t bg-slate-50 gap-3">
                    <Button
                        variant="outline"
                        onClick={onClose}
                    >
                        Fermer
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}