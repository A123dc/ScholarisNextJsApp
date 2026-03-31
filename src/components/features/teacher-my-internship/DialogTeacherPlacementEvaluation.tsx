/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Send, Star, ArrowLeft, AlertCircle, ChevronRight } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogFooter,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { IPlacementForEvaluation } from "@/types/plannificationInternshipAreasTypes";
import { UIStudentFeedbackForm, UIStudentQuestion } from "@/types/feedbackTypes";
import { SubmitResponseForEvaluation, finalizePlacement } from "@/actions/internshipAction";
import { IFinalizePlacement } from "@/types/internshipAreaType";
import { transformUIAnswerToAPI } from "@/lib/feedbackTransformers";
import { showToast } from "@/components/ui/showToast";

interface DialogTeacherPlacementEvaluationProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    placement: IPlacementForEvaluation | null;
    feedbackForm: UIStudentFeedbackForm | null;
    formLoading?: boolean;
    onSuccess?: () => void;
}

export function DialogTeacherPlacementEvaluation({
    open,
    onOpenChange,
    placement,
    feedbackForm,
    formLoading = false,
    onSuccess,
}: DialogTeacherPlacementEvaluationProps) {
    const { register, handleSubmit, watch, setValue, formState: { errors }, trigger, reset } = useForm();
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [ratingValues, setRatingValues] = useState<{ [key: string]: number }>({});
    const [answers, setAnswers] = useState<{ [key: string]: any }>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showFinalStep, setShowFinalStep] = useState(false);

    useEffect(() => {
        if (open && placement) {
            setCurrentQuestionIndex(0);
            setRatingValues({});
            setAnswers({});
            setShowFinalStep(false);
            reset();
        }
    }, [open, placement, reset]);

    if (!placement) return null;

    const campaignTitle = `Évaluation – ${placement.student_first_name} ${placement.student_last_name}`;
    const currentQuestion: UIStudentQuestion | undefined = feedbackForm?.questions[currentQuestionIndex];
    const showLoadingOrEmpty = formLoading || !feedbackForm || !currentQuestion;
    const isLastQuestion = feedbackForm != null && currentQuestionIndex === feedbackForm.questions.length - 1;
    const totalQuestions = feedbackForm?.questions.length ?? 0;
    const baseProgress = totalQuestions
        ? ((currentQuestionIndex + 1) / totalQuestions) * 100
        : 0;
    const progress = showFinalStep ? 100 : baseProgress;

    const handleRatingClick = (questionId: string, rating: number) => {
        setRatingValues((prev) => ({ ...prev, [questionId]: rating }));
        setValue(questionId, rating);
        setAnswers((prev) => ({ ...prev, [questionId]: rating }));
    };

    const handleNext = async () => {
        if (!currentQuestion) return;
        const isValid = await trigger(currentQuestion.id);
        const currentValue = watch(currentQuestion.id);
        if (!currentValue) return;
        if (isValid && currentQuestionIndex < (feedbackForm?.questions.length ?? 0) - 1) {
            setCurrentQuestionIndex((i) => i + 1);
        }
    };

    const handlePrevious = () => {
        if (showFinalStep) {
            setShowFinalStep(false);
            return;
        }
        if (currentQuestionIndex > 0) setCurrentQuestionIndex((i) => i - 1);
    };

    const handleGoToFinalStep = async () => {
        if (!currentQuestion) return;
        const isValid = await trigger(currentQuestion.id);
        const currentValue = watch(currentQuestion.id);
        if (!currentValue) return;
        if (isValid) {
            setShowFinalStep(true);
        }
    };

    const handleFormSubmit = async (data: any) => {
        if (!feedbackForm || !placement) return;
        setIsSubmitting(true);
        try {
            const apiAnswers = feedbackForm.questions.map((q: UIStudentQuestion) =>
                transformUIAnswerToAPI(q.id, q.type, data[q.id] ?? answers[q.id])
            );
            console.log('-->apiAnswers', apiAnswers);
            console.log('-->placement.response_code', placement.response_code);
            const result = await SubmitResponseForEvaluation(placement.response_code, apiAnswers);

            if (result.code !== "success") {
                showToast({
                    variant: "error-solid",
                    message: "Erreur",
                    description: result.error || "Erreur lors de la soumission des réponses",
                    position: "top-center",
                });
                return;
            }

            const finalizePayload: IFinalizePlacement = {
                finalGrade: Number(data.finalGrade),
                comment: data.finalComment ?? "",
            };

            const finalizeResult = await finalizePlacement(placement.placement_code, finalizePayload);

            if (finalizeResult.code === "success") {
                showToast({
                    variant: "success-solid",
                    message: "Succès",
                    description: "L'évaluation a été soumise et le stage a été finalisé avec succès.",
                    position: "top-center",
                });
                onSuccess?.();
                onOpenChange(false);
            } else {
                showToast({
                    variant: "error-solid",
                    message: "Erreur",
                    description: finalizeResult.error || "Les réponses ont été enregistrées mais la finalisation du stage a échoué.",
                    position: "top-center",
                });
            }
        } catch (error) {
            console.error("Error submitting evaluation:", error);
            showToast({
                variant: "error-solid",
                message: "Erreur",
                description: "Une erreur est survenue lors de la soumission",
                position: "top-center",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        if (!isSubmitting) onOpenChange(false);
    };

    if (showLoadingOrEmpty) {
        return (
            <Dialog open={open} onOpenChange={handleClose}>
                <DialogContent className="md:min-w-[32rem] max-h-[95vh] p-6" aria-describedby={undefined}>
                    <DialogTitle className="sr-only">
                        {formLoading ? "Chargement du formulaire d'évaluation" : "Évaluation"}
                    </DialogTitle>
                    <div className="flex items-center justify-center py-12 text-slate-500">
                        {formLoading ? "Chargement du formulaire..." : "Aucune question disponible."}
                    </div>
                </DialogContent>
            </Dialog>
        );
    }

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
                <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                        <div className="flex items-center justify-between mb-4">
                        <div>
                            <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                                {campaignTitle}
                            </DialogTitle>
                            <DialogDescription className="text-left text-sm text-slate-500 mt-1">
                                {feedbackForm.title}
                            </DialogDescription>
                        </div>
                        <Badge className="px-3 py-1.5 bg-blue-100 text-blue-700 text-sm font-semibold rounded-full border border-blue-200">
                            {showFinalStep
                                ? "Étape finale"
                                : `Question ${currentQuestionIndex + 1}/${feedbackForm.questions.length}`}
                        </Badge>
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-slate-600">
                            <span>Progression</span>
                            <span className="font-semibold">{Math.round(progress)}%</span>
                        </div>
                        <Progress
                            value={progress}
                            className="h-2 bg-slate-200 [&>div]:bg-gradient-to-r [&>div]:from-blue-600 [&>div]:to-indigo-600 [&>div]:shadow-lg [&>div]:shadow-blue-500/50"
                        />
                    </div>
                </DialogHeader>

                <div className="p-6 max-h-[calc(95vh-160px)] overflow-y-auto">
                    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
                        {!showFinalStep && (
                            <div className="flex flex-col">
                                <div className="mb-6">
                                    <div className="flex items-start space-x-3 mb-6">
                                        <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg text-white font-bold text-lg shadow-lg shadow-blue-500/30">
                                            {currentQuestionIndex + 1}
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="text-lg font-bold text-slate-900 mb-1">
                                                {currentQuestion.text}
                                                <span className="text-red-500 ml-1">*</span>
                                            </h4>
                                            <p className="text-xs text-slate-500">
                                                {currentQuestion.type === "rating" && "Cliquez sur les étoiles pour noter"}
                                                {currentQuestion.type === "multiple_choice" && "Sélectionnez une option"}
                                                {currentQuestion.type === "text" && "Rédigez votre réponse"}
                                            </p>
                                        </div>
                                    </div>

                                    {currentQuestion.type === "rating" && (
                                        <div className="flex flex-col items-center justify-center py-8 bg-gradient-to-br from-slate-50 to-blue-50 rounded-xl border border-slate-200">
                                            <div className="flex items-center space-x-2 mb-4">
                                                {[1, 2, 3, 4, 5].map((rating) => (
                                                    <button
                                                        key={rating}
                                                        type="button"
                                                        onClick={() => handleRatingClick(currentQuestion.id, rating)}
                                                        className="transition-all duration-200 hover:scale-110"
                                                    >
                                                        <Star
                                                            className={`w-12 h-12 transition-all duration-200 ${
                                                                (ratingValues[currentQuestion.id] || 0) >= rating
                                                                    ? "text-yellow-400 fill-yellow-400"
                                                                    : "text-slate-300"
                                                            }`}
                                                        />
                                                    </button>
                                                ))}
                                            </div>
                                            {ratingValues[currentQuestion.id] != null && (
                                                <p className="text-2xl font-bold text-slate-900">
                                                    {ratingValues[currentQuestion.id]} / 5
                                                </p>
                                            )}
                                            <input
                                                type="hidden"
                                                {...register(currentQuestion.id, { required: true })}
                                                value={ratingValues[currentQuestion.id] ?? ""}
                                            />
                                        </div>
                                    )}
                                    {currentQuestion.type === "multiple_choice" && currentQuestion.options && (
                                        <div className="space-y-3">
                                            {currentQuestion.options.map((option, index) => (
                                                <label
                                                    key={index}
                                                    className="flex items-center space-x-4 p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50"
                                                >
                                                    <input
                                                        type="radio"
                                                        {...register(currentQuestion.id, { required: true })}
                                                        value={option}
                                                        className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                                                    />
                                                    <span className="flex-1 font-medium text-slate-900">{option}</span>
                                                </label>
                                            ))}
                                        </div>
                                    )}
                                    {currentQuestion.type === "text" && (
                                        <div>
                                            <Textarea
                                                {...register(currentQuestion.id, { required: true })}
                                                placeholder="Entrez votre réponse ici..."
                                                rows={8}
                                                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                                            />
                                        </div>
                                    )}

                                    {errors[currentQuestion.id] && (
                                        <div className="flex items-center space-x-2 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                            <AlertCircle className="w-5 h-5 text-red-600" />
                                            <p className="text-sm text-red-600 font-medium">
                                                Cette question est obligatoire
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {showFinalStep && (
                            <div className="space-y-6">
                                <div className="flex items-start space-x-3 mb-4">
                                    <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg text-white font-bold text-lg shadow-lg shadow-emerald-500/30">
                                        ✓
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-lg font-bold text-slate-900 mb-1">
                                            Note finale et appréciation
                                            <span className="text-red-500 ml-1">*</span>
                                        </h4>
                                        <p className="text-xs text-slate-500">
                                            Attribuez une note quantitative globale au stage et rédigez une appréciation
                                            synthétique qui sera enregistrée dans le dossier de l&#39;étudiant.
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                                    <div className="md:col-span-1 space-y-2">
                                        <label className="text-sm font-semibold text-slate-800">
                                            Note finale sur 20
                                            <span className="text-red-500 ml-1">*</span>
                                        </label>
                                        <Input
                                            type="number"
                                            min={0}
                                            max={20}
                                            step={0.5}
                                            {...register("finalGrade", {
                                                required: true,
                                                min: 0,
                                                max: 20,
                                                valueAsNumber: true,
                                            })}
                                            className="w-full"
                                        />
                                        <p className="text-xs text-slate-500 mt-1">
                                            Entrez une note comprise entre 0 et 20.
                                        </p>
                                    </div>

                                    <div className="md:col-span-2 space-y-2">
                                        <label className="text-sm font-semibold text-slate-800">
                                            Appréciation globale
                                            <span className="text-red-500 ml-1">*</span>
                                        </label>
                                        <Textarea
                                            {...register("finalComment", { required: true })}
                                            placeholder="Décrivez brièvement les forces, axes d&#39;amélioration et la performance globale de l&#39;étudiant pendant son stage..."
                                            rows={6}
                                            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 resize-none bg-white"
                                        />
                                    </div>
                                </div>

                                {(errors.finalGrade || errors.finalComment) && (
                                    <div className="flex items-center space-x-2 mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                                        <AlertCircle className="w-5 h-5 text-red-600" />
                                        <p className="text-sm text-red-600 font-medium">
                                            La note finale et l&#39;appréciation sont obligatoires pour finaliser le stage.
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </form>
                </div>

                <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50 sticky bottom-0 z-10">
                    <div className="flex items-center justify-between w-full">
                        <Button
                            type="button"
                            onClick={handlePrevious}
                            disabled={(currentQuestionIndex === 0 && !showFinalStep) || isSubmitting}
                            variant="secondary"
                            className="px-6 py-2 text-slate-700 hover:bg-slate-100 border border-slate-300 rounded-lg transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Précédent
                        </Button>

                        <div className="flex items-center space-x-3 justify-end">
                            <Button
                                type="button"
                                onClick={handleClose}
                                disabled={isSubmitting}
                                variant="outline"
                                className="px-6 py-2 text-slate-700 hover:bg-slate-100 border border-slate-300 rounded-lg transition-all duration-200 font-medium"
                            >
                                Annuler
                            </Button>

                            {showFinalStep ? (
                                <Button
                                    type="submit"
                                    onClick={handleSubmit(handleFormSubmit)}
                                    disabled={isSubmitting}
                                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg shadow-blue-500/30 font-medium flex items-center space-x-2"
                                >
                                    <Send className="w-4 h-4" />
                                    <span>{isSubmitting ? "Envoi..." : "Terminer l'évaluation"}</span>
                                </Button>
                            ) : isLastQuestion ? (
                                <Button
                                    type="button"
                                    onClick={handleGoToFinalStep}
                                    disabled={isSubmitting}
                                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg shadow-blue-500/30 font-medium flex items-center space-x-2"
                                >
                                    <span>Continuer vers la note finale</span>
                                    <ChevronRight className="w-4 h-4 ml-2" />
                                </Button>
                            ) : (
                                <Button
                                    type="button"
                                    onClick={handleNext}
                                    disabled={isSubmitting}
                                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg shadow-blue-500/30 font-medium flex items-center space-x-2"
                                >
                                    <span>Suivant</span>
                                    <ChevronRight className="w-4 h-4 ml-2" />
                                </Button>
                            )}
                        </div>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
