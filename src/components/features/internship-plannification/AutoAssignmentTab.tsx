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
import { IAffectationPlannificationInternshipArea, IPlannificationStudent } from "@/types/plannificationInternshipAreasTypes";
import { IGetInternshipAreas } from "@/types/internshipAreaType";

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
  students: IPlannificationStudent[]; // Add this
  sites: IGetInternshipAreas[];      // Add this
  autoResults: IAffectationPlannificationInternshipArea[];
  setAutoConstraints: (constraints: any) => void;
  isCalculating: boolean;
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
  students,
  sites,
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
          {/* Step 3: Results */}
       {autoStep === 3 && (
         <div className="space-y-6">
           {isCalculating ? (
             <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="w-16 h-16 text-indigo-600 animate-spin" />
                <p className="mt-4 font-bold">Calcul des meilleures options...</p>
             </div>
           ) : (
             <>
               <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20">
                 <CheckCircle2 className="h-5 w-5 text-green-600" />
                 <AlertDescription className="text-green-800">
                   {autoResults.length} affectations optimisées prêtes à être validées.
                 </AlertDescription>
               </Alert>

               <div className="border rounded-lg overflow-hidden">
                 <div className="max-h-[400px] overflow-y-auto">
                   {autoResults.map((result, index) => {
                     // FIND NAMES FROM IDs
                     const student = students.find(s => s.user_code === result.student_user_code);
                     const site = sites.find(s => s.location_id === result.location_id);

                     return (
                       <div key={index} className="flex items-center justify-between p-4 border-b last:border-0 bg-white">
                         <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold">
                             {index + 1}
                           </div>
                           <div>
                             <p className="font-medium text-sm">
                               {student ? `${student.first_name} ${student.last_name}` : result.student_user_code}
                             </p>
                             <p className="text-xs text-gray-500">
                               {site ? site.name : `Terrain ID: ${result.location_id}`}
                             </p>
                           </div>
                         </div>
                         <Badge variant="secondary" className="bg-green-100 text-green-700 border-none">
                           Suggéré
                         </Badge>
                       </div>
                     );
                   })}
                 </div>
               </div>

               <div className="flex justify-between pt-4">
                 <Button variant="outline" onClick={() => { setAutoStep(1); setAutoResults([]); }}>
                   Annuler
                 </Button>
                 <Button onClick={handleValidateAutoAssignments} className="bg-green-600 hover:bg-green-700">
                   Confirmer l'affectation massive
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