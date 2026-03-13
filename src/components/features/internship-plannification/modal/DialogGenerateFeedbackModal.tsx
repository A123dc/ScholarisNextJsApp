"use client";

import React, { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useFeedbackForms } from "@/hooks/feature/feedback/useFeedbackForms";
import { IGetFeedbackForm } from "@/types/feedbackTypes";

interface GenerateFeedbackModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (formCode: string) => Promise<void>;
    internshipTitle: string;
    loading: boolean;
}

export function DialogGenerateFeedbackModal({
    isOpen,
    onClose,
    onConfirm,
    internshipTitle,
    loading: isSubmitting,
}: GenerateFeedbackModalProps) {
   // eslint-disable-next-line @typescript-eslint/no-unused-vars
   const { formsList, loading: isLoadingForms, loadForms } = useFeedbackForms();
    const [selectedForm, setSelectedForm] = useState<string>("");

    // Filter strictly for INTERNSHIPS now that we handled the mapping in the hook
    const internshipForms = formsList.filter(
        (f: IGetFeedbackForm) => f.target_level_code === "INTERNSHIPS"
    );

    const handleConfirm = async () => {
        if (!selectedForm) return;
        await onConfirm(selectedForm);
        setSelectedForm(""); 
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
                <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                    <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">Générer les Feedbacks</DialogTitle>
                    <DialogDescription>
                        Choisissez le modèle de formulaire à envoyer aux participants pour le stage : <br />
                        <span className="font-semibold text-foreground">{internshipTitle}</span>
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto p-6">
                    <label className="text-sm font-medium mb-2 block">
                        Modèle de formulaire
                    </label>
                    {/* 2. In your JSX, map over internshipForms instead of formsList */}
                    {isLoadingForms ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <select
                            className="w-full p-2.5 bg-background border rounded-md text-sm outline-none"
                            value={selectedForm}
                            onChange={(e) => setSelectedForm(e.target.value)}
                        >
                            <option value="">-- Sélectionner un modèle --</option>
                            {internshipForms.map((form) => (
                                <option key={form.form_code} value={form.form_code}>
                                    {form.title}
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                <DialogFooter className="p-4 border-t bg-slate-50 gap-3">
                    <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
                        Annuler
                    </Button>
                    <Button
                        onClick={handleConfirm}
                        disabled={!selectedForm || isSubmitting}
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Génération...
                            </>
                        ) : (
                            "Lancer la génération"
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}