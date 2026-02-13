"use client";

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
    Dialog, 
    DialogContent, 
    DialogDescription, 
    DialogHeader, 
    DialogTitle, 
    DialogFooter 
} from '@/components/ui/dialog';
import { 
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Loader2, RefreshCw } from 'lucide-react';
import { UpdateApplicationStatePayload, ICandidatureItem } from '@/types/candidateTypes';

interface DialogUpdateAppStateProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    application: ICandidatureItem | null;
    onSave: (applicationCode: string, data: UpdateApplicationStatePayload) => Promise<void>;
}

const DialogUpdateAppState: React.FC<DialogUpdateAppStateProps> = ({ 
    open, 
    onOpenChange, 
    application, 
    onSave 
}) => {
    
    const [formData, setFormData] = useState<UpdateApplicationStatePayload>({
        status: "APPROVED",
        reason: "",
        note: 0,
        comment: "",
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formErrors, setFormErrors] = useState<{ reason?: string; note?: string }>({});

    useEffect(() => {
        if (open && application) {
            setFormData({
                status: "APPROVED",
                reason: "",
                note: 0,
                comment: "",
            });
            setFormErrors({});
        }
    }, [open, application]);

    const updateField = (field: keyof UpdateApplicationStatePayload, value: UpdateApplicationStatePayload[keyof UpdateApplicationStatePayload]) => {
        setFormErrors(prev => ({ ...prev, [field]: undefined }));
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();

        // Validation
        const errors: { reason?: string; note?: string } = {};
        if (!formData.reason || formData.reason.trim().length < 3) {
            errors.reason = "Un motif est requis pour documenter cette décision.";
        }
        if (formData.note !== undefined && (formData.note < 0 || formData.note > 100)) {
            errors.note = "La note doit être comprise entre 0 et 100.";
        }

        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        if (!application?.application_code) return;

        setIsSubmitting(true);
        try {
            await onSave(application.application_code, formData);
            onOpenChange(false);
        } catch (error) {
            console.error("Update State Error:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    // UI Logic for status-based styling
    const isRejected = formData.status === "REJECTED";
    const statusIconColor = isRejected ? "text-red-600 bg-red-100" : "text-green-600 bg-green-100";
    const submitBtnClass = isRejected ? "bg-red-600 hover:bg-red-700" : "bg-indigo-600 hover:bg-indigo-700";

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
                
                <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                    <div className="flex items-center gap-3">
                        <div className={`p-2.5 rounded-xl ${statusIconColor}`}>
                            <RefreshCw className="w-6 h-6" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-bold text-slate-900">
                                Décision sur la candidature
                            </DialogTitle>
                            <DialogDescription className="text-sm font-medium text-slate-500">
                                {application?.applicant_first_name} {application?.applicant_last_name} — {application?.application_code}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
                    <form id="update-app-state-form" className="space-y-5" onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {/* Status Selection */}
                            <div className="space-y-2">
                                <Label htmlFor="status" className="text-sm font-semibold">Nouveau Statut</Label>
                                <Select 
                                    value={formData.status} 
                                    onValueChange={(value) => updateField('status', value)}
                                    disabled={isSubmitting}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Choisir un statut" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="APPROVED">APPROUVER</SelectItem>
                                        <SelectItem value="REJECTED">REJETER</SelectItem>
                                        <SelectItem value="IN_PROGRESS">EN COURS</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Note Input */}
                            <div className="space-y-2">
                                <Label htmlFor="note" className="text-sm font-semibold">Note finale (0 - 100)</Label>
                                <Input
                                    id="note"
                                    type="number"
                                    value={formData.note}
                                    onChange={(e) => updateField('note', parseInt(e.target.value) || 0)}
                                    disabled={isSubmitting}
                                    className={formErrors.note ? "border-red-500" : ""}
                                />
                                {formErrors.note && <p className="text-xs text-red-500">{formErrors.note}</p>}
                            </div>
                        </div>

                        {/* Reason Input */}
                        <div className="space-y-2">
                            <Label htmlFor="reason" className="text-sm font-semibold">
                                Motif {isRejected ? "du rejet" : "de la décision"} <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="reason"
                                placeholder={isRejected ? "Ex: Compétences techniques insuffisantes..." : "Ex: Profil validé par le jury..."}
                                value={formData.reason}
                                onChange={(e) => updateField('reason', e.target.value)}
                                disabled={isSubmitting}
                                className={formErrors.reason ? "border-red-500" : ""}
                            />
                            {formErrors.reason && <p className="text-xs text-red-500">{formErrors.reason}</p>}
                        </div>

                        {/* Comment Area */}
                        <div className="space-y-2">
                            <Label htmlFor="comment" className="text-sm font-semibold">Observations internes</Label>
                            <span className="text-xs text-slate-400 ml-1">(Optionnel)</span>
                            <Textarea
                                id="comment"
                                rows={4}
                                placeholder="Détails supplémentaires sur le processus de décision..."
                                value={formData.comment}
                                onChange={(e) => updateField('comment', e.target.value)}
                                disabled={isSubmitting}
                                className="resize-none focus:ring-indigo-500"
                            />
                        </div>
                    </form>
                </div>

                <DialogFooter className="p-4 md:p-8 border-t border-slate-200 sticky bottom-0 bg-slate-50 flex justify-end -mx-6">
                    <div className="flex items-center space-x-3">
                        <Button
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isSubmitting}
                        >
                            Annuler
                        </Button>
                        <Button
                            form="update-app-state-form"
                            type="submit"
                            disabled={isSubmitting}
                            className={`${submitBtnClass} text-white min-w-[160px] transition-colors`}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                     Mise à jour...
                                </>
                            ) : (
                                `Confirmer : ${formData.status}`
                            )}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default DialogUpdateAppState;