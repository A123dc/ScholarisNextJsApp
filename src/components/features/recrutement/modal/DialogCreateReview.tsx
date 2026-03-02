"use client";

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Loader2, ClipboardCheck } from 'lucide-react';
import { ReviewTeacherApplicationPayload, ICandidatureItem } from '@/types/candidateTypes';

interface DialogCreateReviewProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    application: ICandidatureItem | null;
    onSave: (data: ReviewTeacherApplicationPayload) => Promise<void>;
}

const DialogCreateReview: React.FC<DialogCreateReviewProps> = ({ open, onOpenChange, application, onSave }) => {
    
    // Only keeping note and comment in the state
    const [formData, setFormData] = useState<ReviewTeacherApplicationPayload>({
        note: 0,
        comment: "",
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formErrors, setFormErrors] = useState<{ note?: string }>({});

    useEffect(() => {
        if (open && application) {
            setFormData({
                note: 0,
                comment: "",
            });
            setFormErrors({});
        }
    }, [open, application]);

    const updateField = (field: keyof ReviewTeacherApplicationPayload, value: string | number) => {
        setFormErrors(prev => ({ ...prev, [field]: undefined }));
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const errors: any = {};
        if (formData.note < 0 || formData.note > 100) {
            errors.note = "La note doit être entre 0 et 100";
        }

        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        setIsSubmitting(true);
        try {
            // Sends only { note, comment }
            await onSave(formData);
            onOpenChange(false);
        } catch (error) {
            console.error("Review Error:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
                
                <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-indigo-100 rounded-xl text-indigo-600">
                            <ClipboardCheck className="w-6 h-6" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-bold text-slate-900">
                                Évaluation du Dossier
                            </DialogTitle>
                            <DialogDescription className="text-sm font-medium text-indigo-600">
                                {application?.applicant_first_name}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
                    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
                        
                        <div className="grid grid-cols-1 gap-5">
                            {/* Score Input */}
                            <div className="space-y-2">
                                <Label htmlFor="note" className="text-sm font-semibold">Note attribuée (0 - 100)</Label>
                                <Input
                                    id="note"
                                    type="number"
                                    value={formData.note}
                                    onChange={(e) => updateField('note', parseInt(e.target.value) || 0)}
                                    disabled={isSubmitting}
                                    className={formErrors.note ? 'border-red-500' : 'focus:ring-indigo-500'}
                                />
                                {formErrors.note && <p className="text-xs text-red-500">{formErrors.note}</p>}
                            </div>

                            {/* Comment Textarea */}
                            <div className="space-y-2">
                                <Label htmlFor="comment" className="text-sm font-semibold">Commentaire professionnel</Label>
                                <span className="text-xs text-slate-400 ml-1">(Optionnel)</span>
                                <Textarea
                                    id="comment"
                                    value={formData.comment}
                                    onChange={(e) => updateField('comment', e.target.value)}
                                    rows={6}
                                    placeholder="Décrivez les points forts ou les réserves sur ce candidat..."
                                    className="resize-none focus:ring-indigo-500"
                                    disabled={isSubmitting}
                                />
                            </div>
                        </div>
                    </form>
                </div>

                <DialogFooter className="p-4 md:p-6 border-t border-slate-200 sticky bottom-0 bg-slate-50 flex justify-end">
                    <div className="flex items-center space-x-3">
                        <Button
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isSubmitting}
                        >
                            Annuler
                        </Button>
                        <Button
                            type="button"
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white min-w-[140px]"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Sauvegarde...
                                </>
                            ) : (
                                "Valider l'évaluation"
                            )}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default DialogCreateReview;