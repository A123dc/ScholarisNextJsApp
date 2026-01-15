import React from "react";
import { Sparkles, ChevronRight, Target, MapPin, Zap, AlertCircle, Loader2, CheckCircle2, Building2, TrendingUp, Check } from "lucide-react";
import { cn } from "@/lib/utils"; // Assurez-vous d'avoir cet utilitaire ou remplacez par du CSS standard
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

// Typage des props
interface AutoAssignmentProps {
  autoStep: number;
  setAutoStep: (step: number) => void;
  autoParams: {
    level: string;
    internshipType: string;
    startDate: string;
    endDate: string;
  };
  setAutoParams: (params: any) => void;
  autoConstraints: {
    equalDistribution: boolean;
    respectPreferences: boolean;
    rotationMandatory: boolean;
    respectCapacity: boolean;
  };
  setAutoConstraints: (constraints: any) => void;
  isCalculating: boolean;
  autoResults: any[];
  setAutoResults: (results: any[]) => void;
  handleLaunchAutoAssignment: () => void;
  handleValidateAutoAssignments: () => void;
  LEVELS: string[];
  SPECIALTIES: string[];
}

export const AutoAssignmentTab = ({
  autoStep,
  setAutoStep,
  autoParams,
  setAutoParams,
  autoConstraints,
  setAutoConstraints,
  isCalculating,
  autoResults,
  setAutoResults,
  handleLaunchAutoAssignment,
  handleValidateAutoAssignments,
  LEVELS,
  SPECIALTIES,
}: AutoAssignmentProps) => {
  return (
    <TabsContent value="auto" className="mt-6">
      <Card className="shadow-xl max-w-4xl mx-auto border-gray-200 dark:border-gray-700">
        <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-indigo-50/30 dark:from-gray-900 dark:to-indigo-900/10">
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-indigo-600" />
            Assistant d'Affectation Automatique
          </CardTitle>
          <CardDescription>
            Algorithme intelligent pour optimiser les affectations
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6">
          {/* Étape 1 : Paramètres */}
          {autoStep === 1 && (
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="autoLevel" className="text-base font-semibold">
                    Promotion / Niveau *
                  </Label>
                  <Select
                    value={autoParams.level}
                    onValueChange={(value) => setAutoParams({ ...autoParams, level: value })}
                  >
                    <SelectTrigger id="autoLevel" className="h-11">
                      <SelectValue placeholder="Sélectionnez" />
                    </SelectTrigger>
                    <SelectContent>
                      {LEVELS.map((level) => (
                        <SelectItem key={level} value={level}>
                          {level}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="autoType" className="text-base font-semibold">
                    Type de stage *
                  </Label>
                  <Select
                    value={autoParams.internshipType}
                    onValueChange={(value) => setAutoParams({ ...autoParams, internshipType: value })}
                  >
                    <SelectTrigger id="autoType" className="h-11">
                      <SelectValue placeholder="Sélectionnez" />
                    </SelectTrigger>
                    <SelectContent>
                      {SPECIALTIES.map((spec) => (
                        <SelectItem key={spec} value={spec}>
                          {spec}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-base font-semibold">Date de début *</Label>
                    <Input
                      type="date"
                      value={autoParams.startDate}
                      onChange={(e) => setAutoParams({ ...autoParams, startDate: e.target.value })}
                      className="h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-base font-semibold">Date de fin *</Label>
                    <Input
                      type="date"
                      value={autoParams.endDate}
                      onChange={(e) => setAutoParams({ ...autoParams, endDate: e.target.value })}
                      className="h-11"
                    />
                  </div>
                </div>
              </div>
              <Separator />
              <div className="flex justify-end">
                <Button
                  onClick={() => setAutoStep(2)}
                  disabled={!autoParams.level || !autoParams.internshipType || !autoParams.startDate || !autoParams.endDate}
                  className="bg-indigo-600 hover:bg-indigo-700"
                  size="lg"
                >
                  Configurer les contraintes
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Étape 2 : Contraintes */}
          {autoStep === 2 && (
            <div className="space-y-6">
              <div className="space-y-4">
                {[
                  { id: "equalDistribution", title: "Répartition équitable", description: "Équilibrer le nombre d'étudiants par terrain", icon: Target },
                  { id: "respectPreferences", title: "Préférences géographiques", description: "Prendre en compte la localisation", icon: MapPin },
                  { id: "rotationMandatory", title: "Rotation obligatoire", description: "Éviter le même terrain deux fois", icon: Zap },
                  { id: "respectCapacity", title: "Respecter les capacités", description: "Ne jamais dépasser la capacité d'accueil", icon: AlertCircle },
                ].map((constraint) => {
                  const Icon = constraint.icon;
                  const isActive = (autoConstraints as any)[constraint.id];
                  return (
                    <div key={constraint.id} className={cn("flex items-center justify-between p-4 rounded-xl border-2 transition-all", isActive ? "border-indigo-300 bg-indigo-50 dark:border-indigo-700 dark:bg-indigo-900/20" : "border-gray-200 dark:border-gray-700")}>
                      <div className="flex items-start gap-3 flex-1">
                        <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0", isActive ? "bg-indigo-100 dark:bg-indigo-900/40" : "bg-gray-100 dark:bg-gray-800")}>
                          <Icon className={cn("w-5 h-5", isActive ? "text-indigo-600 dark:text-indigo-400" : "text-gray-400")} />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900 dark:text-gray-100">{constraint.title}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{constraint.description}</p>
                        </div>
                      </div>
                      <Switch checked={isActive} onCheckedChange={(checked) => setAutoConstraints({ ...autoConstraints, [constraint.id]: checked })} />
                    </div>
                  );
                })}
              </div>
              <Separator />
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setAutoStep(1)} size="lg">Retour</Button>
                <Button onClick={handleLaunchAutoAssignment} className="bg-indigo-600 hover:bg-indigo-700" size="lg">
                  <Sparkles className="w-4 h-4 mr-2" /> Lancer l'algorithme
                </Button>
              </div>
            </div>
          )}

          {/* Étape 3 : Résultats */}
          {autoStep === 3 && (
            <div className="space-y-6">
              {isCalculating ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="relative">
                    <Loader2 className="w-16 h-16 text-indigo-600 animate-spin" />
                    <Sparkles className="w-8 h-8 text-indigo-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  </div>
                  <p className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-6">Calcul en cours...</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Optimisation des affectations</p>
                </div>
              ) : (
                <>
                  <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-800">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <AlertDescription className="text-green-800 dark:text-green-200 font-medium">
                      Algorithme terminé ! {autoResults.length} affectation(s) générée(s).
                    </AlertDescription>
                  </Alert>

                  <div className="grid grid-cols-3 gap-4">
                    <Card className="border-l-4 border-l-green-500">
                        <CardContent className="p-4 flex items-center gap-3">
                            <CheckCircle2 className="w-8 h-8 text-green-600" />
                            <div>
                                <p className="text-2xl font-bold">{autoResults.length}</p>
                                <p className="text-xs text-gray-500">Affectations</p>
                            </div>
                        </CardContent>
                    </Card>
                    {/* ... Autres mini-cards de stats (Sites, Réussite) ... */}
                  </div>

                  <div className="border rounded-lg overflow-hidden">
                    <div className="bg-gray-50 dark:bg-gray-800 px-4 py-3 border-b">
                      <p className="font-semibold">Aperçu des affectations</p>
                    </div>
                    <div className="max-h-[400px] overflow-y-auto">
                      {autoResults.map((result, index) => (
                        <div key={result.id} className={cn("flex items-center justify-between p-4 border-b last:border-0", index % 2 === 0 ? "bg-white dark:bg-gray-900" : "bg-gray-50 dark:bg-gray-800")}>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs">{index + 1}</div>
                            <div>
                              <p className="font-medium">{result.studentName}</p>
                              <p className="text-sm text-gray-500">{result.siteName}</p>
                            </div>
                          </div>
                          <Badge className="bg-green-100 text-green-700"><CheckCircle2 className="w-3 h-3 mr-1" /> OK</Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />
                  <div className="flex justify-between">
                    <Button variant="outline" onClick={() => { setAutoStep(1); setAutoResults([]); }} size="lg">Recommencer</Button>
                    <Button onClick={handleValidateAutoAssignments} className="bg-green-600 hover:bg-green-700" size="lg">
                      <Check className="w-4 h-4 mr-2" /> Valider tout
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Indicateur de Progression (Step Dots) */}
          <div className="flex items-center justify-center gap-3 mt-8 pt-6 border-t">
            {[
              { step: 1, label: "Paramètres" },
              { step: 2, label: "Contraintes" },
              { step: 3, label: "Résultats" },
            ].map((item) => (
              <div key={item.step} className="flex flex-col items-center gap-2">
                <div className={cn("w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all", autoStep === item.step ? "bg-indigo-600 text-white scale-110" : autoStep > item.step ? "bg-green-600 text-white" : "bg-gray-200 text-gray-600")}>
                  {autoStep > item.step ? <Check className="w-5 h-5" /> : item.step}
                </div>
                <p className={cn("text-xs font-medium", autoStep >= item.step ? "text-gray-900" : "text-gray-500")}>{item.label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </TabsContent>
  );
};