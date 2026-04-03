'use client'

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  BookOpen, 
  Mail, 
  Clock, 
  ChevronRight, 
  CheckCircle2, 
  Target 
} from 'lucide-react';
import StatCard from '@/components/cards/StatCard';

interface AdminTrackingProps {
  data: {
    notes: {
      saisies: number;
      totales: number;
      retards: Array<{ nom: string; ue: string; joursRetard: number }>;
    };
    requetes: Array<{ id: number; etudiant: string; type: string; heures: number }>;
    taches: Array<{ id: number; label: string; done: boolean; urgent: boolean }>;
  }
}

const AdministrativeTracking = ({ data }: AdminTrackingProps) => {
  const { notes, requetes, taches } = data;

  // Calculs Saisie
  const tauxSaisie = Math.round((notes.saisies / notes.totales) * 100);
  const enseignantsEnRetard = notes.retards.length;

  // Calculs Requêtes
  const requetesEnAttente = requetes.length;
  const requetesVariant = requetesEnAttente > 0 ? "danger" : "success";

  // Calculs Tâches
  const pendingTasks = taches.filter(t => !t.done).length;
  const urgentTasks = taches.filter(t => t.urgent && !t.done).length;
  const taskValue = `${urgentTasks}/${pendingTasks}`;
  const taskVariant = urgentTasks > 0 ? "danger" : pendingTasks > 0 ? "warning" : "success";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* 1. Saisie des Notes */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <BookOpen className="h-5 w-5 text-blue-600" />
            Saisie des Notes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <StatCard
            title="Taux de Saisie"
            value={`${tauxSaisie}%`}
            icon={BookOpen}
            variant={tauxSaisie >= 75 ? "success" : "warning"}
            compact={true}
          >
            <div className="flex flex-col gap-1 mt-2">
              <Progress value={tauxSaisie} className="h-1.5" />
              <span className="text-[10px] font-medium text-slate-500 uppercase">
                {notes.saisies}/{notes.totales} évaluations
              </span>
            </div>
          </StatCard>

          <div className="pt-2">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Retards ({enseignantsEnRetard})</span>
              {enseignantsEnRetard > 0 && <Badge variant="destructive" className="animate-pulse">Action requise</Badge>}
            </div>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {notes.retards.map((ens, idx) => (
                <div key={idx} className="text-xs p-2 bg-slate-50 rounded-lg border border-slate-200 group hover:border-blue-300 transition-colors">
                  <div className="font-bold text-slate-900">{ens.nom}</div>
                  <div className="text-slate-500">{ens.ue} — <span className="text-red-600 font-medium">{ens.joursRetard}j de retard</span></div>
                  <Button size="sm" variant="link" className="h-auto p-0 text-blue-600 mt-1">
                    <Mail className="h-3 w-3 mr-1" /> Rappeler
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Requêtes Étudiantes */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Clock className="h-5 w-5 text-orange-500" />
            Requêtes Étudiantes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <StatCard
            title="En attente"
            value={requetesEnAttente}
            icon={Clock}
            variant={requetesVariant}
            compact={true}
          >
            <span className="text-xs text-slate-500">
              {requetesEnAttente > 0 ? "Traitement prioritaire requis" : "Aucun dossier en attente"}
            </span>
          </StatCard>

          <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
            {requetes.map((req) => (
              <div key={req.id} className="group p-3 bg-white rounded-lg border border-slate-200 hover:shadow-md transition-all">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-bold text-sm text-slate-900">{req.etudiant}</div>
                    <div className="text-xs text-slate-500 font-medium">{req.type}</div>
                  </div>
                  <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">{req.heures}h</Badge>
                </div>
                <Button size="sm" className="w-full mt-3 bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 h-8 transition-colors">
                  Traiter le dossier <ChevronRight className="h-3 w-3 ml-1" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 3. Tâches Pédagogiques */}
      <Card className="shadow-sm border-t-4 border-t-blue-600">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            Tâches Pédagogiques
          </CardTitle>
        </CardHeader>
        <CardContent>
          <StatCard
            title="Urgences / Total"
            value={taskValue}
            icon={Target}
            variant={taskVariant}
            compact={true}
            className="mb-4"
          >
            <span className="text-xs font-medium text-slate-500">
              {pendingTasks} tâche(s) à finaliser
            </span>
          </StatCard>

          <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
            {taches.map((tache) => (
              <div 
                key={tache.id}
                className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
                  tache.done ? 'bg-slate-50 border-slate-100 opacity-60' : 
                  tache.urgent ? 'bg-red-50 border-red-100 hover:border-red-300' : 'bg-white border-slate-200 hover:border-blue-200'
                }`}
              >
                <div className={`mt-1 h-4 w-4 rounded-full border flex items-center justify-center ${tache.done ? 'bg-green-500 border-green-500' : 'border-slate-300'}`}>
                   {tache.done && <CheckCircle2 className="h-3 w-3 text-white" />}
                </div>
                <div className="flex-1">
                  <div className={`text-sm ${tache.done ? 'line-through text-slate-400' : 'font-semibold text-slate-800'}`}>
                    {tache.label}
                  </div>
                  {tache.urgent && !tache.done && (
                    <span className="text-[10px] font-bold text-red-600 uppercase tracking-tighter">Priorité Haute</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

    </div>
  );
};

export default AdministrativeTracking;