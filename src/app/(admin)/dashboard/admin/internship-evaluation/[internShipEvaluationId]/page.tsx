"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  CheckCircle2,
  Star,
  User,
  Building2,
  Calendar,
  Clock,
  FileText,
  ArrowLeft,
  AlertCircle,
  MessageSquare,
  Award,
  ThumbsUp,
  ThumbsDown,
  Minus,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

// ============================================================================
// TYPES
// ============================================================================

interface EvaluationDetail {
  id: string;
  student: {
    id: string;
    name: string;
    level: string;
    email: string;
    photo?: string;
  };
  internship: {
    type: string;
    siteName: string;
    siteLocation: string;
    startDate: string;
    endDate: string;
  };
  supervisorEvaluation: {
    supervisorName: string;
    supervisorEmail: string;
    submittedDate: string;
    criteria: {
      label: string;
      rating: number;
      maxRating: number;
    }[];
    comment: string;
    recommendation: "excellent" | "good" | "average" | "poor";
  };
  coordinatorValidation?: {
    finalGrade: number;
    comment: string;
    validatedBy: string;
    validatedDate: string;
  };
  status: "pending" | "validated";
}

// ============================================================================
// MOCK DATA
// ============================================================================

const EVALUATION_DETAIL: EvaluationDetail = {
  id: "1",
  student: {
    id: "1",
    name: "Marie Kouam",
    level: "Année 3",
    email: "marie.kouam@student.cm",
  },
  internship: {
    type: "Cardiologie",
    siteName: "CHU de Yaoundé - Service de Cardiologie",
    siteLocation: "Yaoundé, Cameroun",
    startDate: "2025-01-15",
    endDate: "2025-03-15",
  },
  supervisorEvaluation: {
    supervisorName: "Dr. Paul Essomba",
    supervisorEmail: "p.essomba@chu.cm",
    submittedDate: "2025-03-17T10:30:00",
    criteria: [
      {
        label: "Ponctualité et assiduité",
        rating: 5,
        maxRating: 5,
      },
      {
        label: "Connaissances théoriques",
        rating: 4,
        maxRating: 5,
      },
      {
        label: "Compétences techniques",
        rating: 4.5,
        maxRating: 5,
      },
      {
        label: "Capacité d'adaptation",
        rating: 5,
        maxRating: 5,
      },
      {
        label: "Relation avec l'équipe",
        rating: 5,
        maxRating: 5,
      },
      {
        label: "Autonomie et initiative",
        rating: 4,
        maxRating: 5,
      },
      {
        label: "Respect des procédures",
        rating: 5,
        maxRating: 5,
      },
      {
        label: "Capacité de communication",
        rating: 4.5,
        maxRating: 5,
      },
    ],
    comment:
      "Marie a démontré un excellent niveau de compétence tout au long de son stage. Elle est très professionnelle, ponctuelle et fait preuve d'une grande rigueur dans son travail. Ses connaissances théoriques sont solides et elle les applique efficacement en pratique. L'équipe a apprécié sa présence et son attitude positive. Elle a su s'intégrer rapidement et participer activement aux activités du service. Je recommande vivement cette étudiante qui a un bel avenir devant elle.",
    recommendation: "excellent",
  },
  status: "pending",
};

// ============================================================================
// COMPOSANT PRINCIPAL
// ============================================================================

export default function EvaluationDetailPage() {
  const [evaluation] = useState<EvaluationDetail>(EVALUATION_DETAIL);
  const [finalGrade, setFinalGrade] = useState<string>("");
  const [coordinatorComment, setCoordinatorComment] = useState<string>("");
  const [validationDialog, setValidationDialog] = useState(false);
  const [isValidating, setIsValidating] = useState(false);

  // Calcul moyenne superviseur
  const supervisorAverage =
    evaluation.supervisorEvaluation.criteria.reduce(
      (acc, c) => acc + (c.rating / c.maxRating) * 5,
      0
    ) / evaluation.supervisorEvaluation.criteria.length;

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleOpenValidation = () => {
    if (!finalGrade || parseFloat(finalGrade) < 0 || parseFloat(finalGrade) > 20) {
    //   toast({
    //     title: "Note invalide",
    //     description: "Veuillez saisir une note entre 0 et 20",
    //     variant: "destructive",
    //   });
      return;
    }
    setValidationDialog(true);
  };

  const handleValidate = async () => {
    setIsValidating(true);

    // Simulation API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // toast({
    //   title: "Stage validé avec succès",
    //   description: `Note finale : ${finalGrade}/20 - L'étudiant a été notifié`,
    // });

    setIsValidating(false);
    setValidationDialog(false);

    // Redirection vers liste
    setTimeout(() => {
      console.log("Redirection vers /stages/evaluations");
    }, 1000);
  };

  const handleBack = () => {
    console.log("Retour vers /stages/evaluations");
  };

  // Rendu recommandation
  const renderRecommendation = () => {
    const config = {
      excellent: {
        label: "Excellent",
        color: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300",
        icon: ThumbsUp,
      },
      good: {
        label: "Bon",
        color: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300",
        icon: ThumbsUp,
      },
      average: {
        label: "Moyen",
        color: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300",
        icon: Minus,
      },
      poor: {
        label: "Insuffisant",
        color: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300",
        icon: ThumbsDown,
      },
    };

    const rec = config[evaluation.supervisorEvaluation.recommendation];
    const Icon = rec.icon;

    return (
      <Badge className={`${rec.color} border text-base px-4 py-2 flex items-center gap-2 w-fit`}>
        <Icon className="w-5 h-5" />
        {rec.label}
      </Badge>
    );
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50/30 to-purple-50/20 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header avec retour */}
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={handleBack}
            className="flex-shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                <FileText className="w-5 h-5 text-white" />
              </div>
              Évaluation de Stage
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Validation et notation finale
            </p>
          </div>
        </div>

        {/* Info Étudiant et Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card Étudiant */}
          <Card className="shadow-lg border-gray-200 dark:border-gray-700">
            <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/10">
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="w-5 h-5 text-blue-600" />
                Informations Étudiant
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-2xl flex-shrink-0 shadow-lg">
                  {evaluation.student.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                    {evaluation.student.name}
                  </h3>
                  <Badge className="bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 mt-2">
                    {evaluation.student.level}
                  </Badge>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" />
                    {evaluation.student.email}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card Stage */}
          <Card className="shadow-lg border-gray-200 dark:border-gray-700">
            <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-indigo-50/30 dark:from-gray-900 dark:to-indigo-900/10">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Building2 className="w-5 h-5 text-indigo-600" />
                Informations Stage
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <Label className="text-xs text-gray-500 dark:text-gray-400">
                  Type de stage
                </Label>
                <p className="font-semibold text-gray-900 dark:text-gray-100 mt-1">
                  {evaluation.internship.type}
                </p>
              </div>

              <div>
                <Label className="text-xs text-gray-500 dark:text-gray-400">
                  Terrain de stage
                </Label>
                <p className="font-semibold text-gray-900 dark:text-gray-100 mt-1">
                  {evaluation.internship.siteName}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {evaluation.internship.siteLocation}
                </p>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="font-medium text-gray-700 dark:text-gray-300">
                  {format(new Date(evaluation.internship.startDate), "dd MMM yyyy", {
                    locale: fr,
                  })}{" "}
                  →{" "}
                  {format(new Date(evaluation.internship.endDate), "dd MMM yyyy", {
                    locale: fr,
                  })}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Évaluation du Maître de Stage */}
        <Card className="shadow-xl border-gray-200 dark:border-gray-700">
          <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-purple-50/30 dark:from-gray-900 dark:to-purple-900/10">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Award className="w-6 h-6 text-purple-600" />
                  Évaluation du Maître de Stage
                </CardTitle>
                <CardDescription className="mt-2">
                  Soumise par {evaluation.supervisorEvaluation.supervisorName} le{" "}
                  {format(
                    new Date(evaluation.supervisorEvaluation.submittedDate),
                    "dd MMMM yyyy à HH:mm",
                    { locale: fr }
                  )}
                </CardDescription>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  Moyenne générale
                </p>
                <div className="flex items-center gap-2 justify-end">
                  <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                    {supervisorAverage.toFixed(1)}
                  </div>
                  <span className="text-gray-500 dark:text-gray-400">/5</span>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6 space-y-6">
            {/* Critères notés */}
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500" />
                Critères d&apos;Évaluation
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {evaluation.supervisorEvaluation.criteria.map((criterion, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-white dark:from-gray-800 dark:to-gray-800/50"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {criterion.label}
                      </p>
                      <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                        {criterion.rating}/{criterion.maxRating}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(criterion.maxRating)].map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            "w-4 h-4",
                            i < Math.floor(criterion.rating)
                              ? "fill-amber-400 text-amber-400"
                              : i < criterion.rating
                              ? "fill-amber-200 text-amber-400"
                              : "text-gray-300 dark:text-gray-600"
                          )}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Commentaire */}
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-blue-600" />
                Commentaire du Superviseur
              </h3>
              <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  {evaluation.supervisorEvaluation.comment}
                </p>
              </div>
            </div>

            <Separator />

            {/* Recommandation */}
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                <Award className="w-5 h-5 text-purple-600" />
                Recommandation Finale
              </h3>
              {renderRecommendation()}
            </div>
          </CardContent>
        </Card>

        {/* Validation Coordinateur */}
        {evaluation.status === "pending" && (
          <Card className="shadow-xl border-2 border-indigo-200 dark:border-indigo-800">
            <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20">
              <CardTitle className="flex items-center gap-2 text-xl">
                <CheckCircle2 className="w-6 h-6 text-indigo-600" />
                Validation du Coordinateur
              </CardTitle>
              <CardDescription>
                Attribuez la note finale et validez le stage
              </CardDescription>
            </CardHeader>

            <CardContent className="p-6 space-y-6">
              <Alert className="border-indigo-200 bg-indigo-50 dark:bg-indigo-900/20 dark:border-indigo-800">
                <AlertCircle className="h-4 w-4 text-indigo-600" />
                <AlertDescription className="text-sm text-indigo-800 dark:text-indigo-200">
                  La validation du stage créera automatiquement une note dans le module
                  académique et notifiera l&apos;étudiant par email.
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="finalGrade" className="text-base font-semibold">
                    Note finale sur 20 *
                  </Label>
                  <Input
                    id="finalGrade"
                    type="number"
                    min="0"
                    max="20"
                    step="0.5"
                    placeholder="Ex: 16"
                    value={finalGrade}
                    onChange={(e) => setFinalGrade(e.target.value)}
                    className="h-12 text-lg font-semibold"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Moyenne superviseur : {supervisorAverage.toFixed(1)}/5 ≈{" "}
                    {((supervisorAverage / 5) * 20).toFixed(1)}/20
                  </p>
                </div>

                <div className="flex items-end">
                  <div className="w-full p-4 rounded-lg bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border-2 border-indigo-200 dark:border-indigo-800">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Aperçu de la note
                    </p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">
                        {finalGrade || "—"}
                      </span>
                      <span className="text-2xl text-gray-500 dark:text-gray-400">
                        /20
                      </span>
                    </div>
                    {finalGrade && (
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                        {parseFloat(finalGrade) >= 16
                          ? "Très Bien"
                          : parseFloat(finalGrade) >= 14
                          ? "Bien"
                          : parseFloat(finalGrade) >= 12
                          ? "Assez Bien"
                          : parseFloat(finalGrade) >= 10
                          ? "Passable"
                          : "Insuffisant"}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="coordinatorComment" className="text-base font-semibold">
                  Commentaire du coordinateur (optionnel)
                </Label>
                <Textarea
                  id="coordinatorComment"
                  placeholder="Ajoutez un commentaire sur la performance globale de l'étudiant..."
                  value={coordinatorComment}
                  onChange={(e) => setCoordinatorComment(e.target.value)}
                  rows={5}
                  className="resize-none"
                />
              </div>

              <Separator />

              <div className="flex justify-end">
                <Button
                  onClick={handleOpenValidation}
                  disabled={!finalGrade}
                  size="lg"
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg"
                >
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  Valider le stage
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Si déjà validé */}
        {evaluation.status === "validated" &&
          evaluation.coordinatorValidation && (
            <Card className="shadow-xl border-2 border-green-200 dark:border-green-800">
              <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                  Stage Validé
                </CardTitle>
                <CardDescription>
                  Validé le{" "}
                  {format(
                    new Date(evaluation.coordinatorValidation.validatedDate),
                    "dd MMMM yyyy",
                    { locale: fr }
                  )}{" "}
                  par {evaluation.coordinatorValidation.validatedBy}
                </CardDescription>
              </CardHeader>

              <CardContent className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Note finale attribuée
                    </p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-green-600 dark:text-green-400">
                        {evaluation.coordinatorValidation.finalGrade}
                      </span>
                      <span className="text-2xl text-gray-500 dark:text-gray-400">
                        /20
                      </span>
                    </div>
                  </div>

                  {evaluation.coordinatorValidation.comment && (
                    <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Commentaire coordinateur
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {evaluation.coordinatorValidation.comment}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
      </div>

      {/* Modal de confirmation */}
      <Dialog open={validationDialog} onOpenChange={setValidationDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
              Confirmer la Validation
            </DialogTitle>
            <DialogDescription>
              Cette action est définitive et créera la note de l&apos;étudiant
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-800">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-sm text-green-800 dark:text-green-200">
                Le système va automatiquement :
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Créer la note dans le module académique</li>
                  <li>Marquer le stage comme validé</li>
                  <li>Notifier l&apos;étudiant par email</li>
                </ul>
              </AlertDescription>
            </Alert>

            <div className="space-y-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Étudiant :
                </span>
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {evaluation.student.name}
                </span>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Stage :
                </span>
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {evaluation.internship.type}
                </span>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Note finale :
                </span>
                <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                  {finalGrade}/20
                </span>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setValidationDialog(false)}
              disabled={isValidating}
              className="w-full sm:w-auto"
            >
              Annuler
            </Button>
            <Button
              onClick={handleValidate}
              disabled={isValidating}
              className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
            >
              {isValidating ? (
                <>
                  <Clock className="w-4 h-4 mr-2 animate-spin" />
                  Validation en cours...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Confirmer la validation
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}