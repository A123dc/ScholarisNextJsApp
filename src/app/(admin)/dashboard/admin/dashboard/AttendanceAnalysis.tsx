'use client'

import React, { useState } from 'react';
import {
  AlertTriangle,
  Users,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  Line,
  ComposedChart,
  Bar
} from '@/components/charts/DynamicChart';
import StatCard from '@/components/cards/StatCard';
import { AtRiskStudent } from '@/types/dashboardType';
import AtRiskStudentsModal from './modal/AtRiskStudentsModal';
import { useAbsenceRate, useAtRiskStudent } from '@/hooks/feature/dashboard/useDashboardData';

interface AttendanceAnalysisProps {
  attendanceData: {
    niveau: string;
    taux: number;
    seuil: number;
    etudiants: number;
  }[];
  atRiskStudents: AtRiskStudent[]; // Gardé pour la modal détaillée
}

const AttendanceAnalysis: React.FC<AttendanceAnalysisProps> = ({ attendanceData, atRiskStudents }) => {
  const [showAtRiskStudents, setShowAtRiskStudents] = useState(false);
  const { data: absenceData, loading, error } = useAbsenceRate();
  const { data: atRiskData, loading: atRiskLoading, error: atRiskError } = useAtRiskStudent();

  // Seuil par défaut à 10% si non défini par le métier
  const  Critical_Limit= 10;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Taux d'Absentéisme Global*/}
      <div className="lg:col-span-2 space-y-4">
        <StatCard
          title={absenceData?.name || "Taux d'Absentéisme Global"}
          value={loading ? "..." : `${absenceData?.value || 0}%`}
          variant={absenceData && absenceData.value > Critical_Limit ? 'danger' : 'success'}
          icon={absenceData && absenceData.value > Critical_Limit ? AlertTriangle : CheckCircle2}
          compact
        >
          {loading ? (
             <div className="flex items-center gap-2 mt-2">
                        <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Chargement...</span>
                      </div>
          ) : error ? (
            <p className="text-[10px] text-destructive mt-2">Données non disponibles</p>
          ) : (
            <div className="space-y-4 pt-1">
              <div className="flex items-center justify-between mt-2">
                <p className=" max-w-[120px]">
                  {absenceData?.description}
                </p>
                <Badge 
                  variant={absenceData!.value > Critical_Limit ? "destructive" : "outline"} 
                  className="text-sm"
                >
                  {absenceData!.value > Critical_Limit ? (
                    <><AlertTriangle className="h-3 w-3 mr-1" /> Au-dessus seuil</>
                  ) : (
                    <><CheckCircle2 className="h-3 w-3 mr-1" /> Optimal</>
                  )}
                </Badge>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Objectif: {Critical_Limit}%</span>
                  <span className="font-medium">
                    Écart: {absenceData!.value > Critical_Limit ? '+' : ''}{(absenceData!.value - Critical_Limit).toFixed(1)}%
                  </span>
                </div>
                <Progress 
                  value={absenceData?.value} 
                  max={Critical_Limit * 1.5} 
                  className={`h-2 ${absenceData!.value > Critical_Limit ? '[&>div]:bg-red-500' : '[&>div]:bg-green-500'}`} 
                />
              </div>
            </div>
          )}
        </StatCard>

        {/* Étudiants à Risque - API DYNAMIQUE */}
        <StatCard
          title={atRiskData?.name || "Étudiants à Risque"}
          value={atRiskLoading ? "..." : (atRiskData?.value.toString() || "0")}
          variant={atRiskData && atRiskData.value > 0 ? 'danger' : 'success'}
          icon={Users}
          main={false}
          compact
        >
          <div className="space-y-4">
            {atRiskLoading ? (
              <div className="flex items-center gap-2 mt-2">
                <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Chargement...</span>
              </div>
            ) : atRiskError ? (
              <p className="text-[10px] text-destructive mt-2">Données non disponibles</p>
            ) : (
              <>
                <p>
                  Nombre d&apos;étudiants ayant dépassé le quota d&apos;absences autorisées.
                </p>
                <AtRiskStudentsModal
                  students={atRiskStudents}
                  isOpen={showAtRiskStudents}
                  onOpenChange={setShowAtRiskStudents}
                />
              </>
            )}
          </div>
        </StatCard>
      </div>

      {/* Graphique Absentéisme (Encore basé sur props pour le détail par niveau) */}
      <Card className="lg:col-span-3">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Absentéisme par Niveau</CardTitle>
          <CardDescription>Visualisation détaillée par promotion</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={attendanceData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
              <XAxis dataKey="niveau" axisLine={false} tickLine={false} tick={{fontSize: 12}} />
              <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12}} />
              <Tooltip />
              <Legend iconType="circle" />
              <Bar dataKey="taux" name="Taux actuel (%)" barSize={35} radius={[4, 4, 0, 0]}>
                {attendanceData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.taux > entry.seuil ? '#ef4444' : '#3b82f6'} 
                  />
                ))}
              </Bar>
              <Line 
                type="monotone" 
                dataKey="seuil" 
                stroke="#ef4444" 
                strokeWidth={2} 
                strokeDasharray="5 5" 
                name="Seuil d'alerte" 
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};

export default AttendanceAnalysis;