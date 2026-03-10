import React from 'react';
import { Card, CardContent, CardTitle, CardHeader } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { TrendingUp, DollarSign, Calendar, Clock, CheckCircle } from 'lucide-react';
import StatCard from '@/components/cards/StatCard';
import Badge from '@/components/custom-ui/Badge';

// interface OverviewTabProps {
//   studentProfile: any;
//   formatCurrency: (amount: number) => string;
//   formatSessionDate: (date: string) => string;
// }
export interface StudentProfileData {
  personal: {
    name: string;
    studentId: string;
    photo: string;
    // ... add others if you use them in this tab
  };
  academics: {
    currentGPA: number;
    totalCredits: number;
    completedCredits: number;
    semesters: Array<{
      name: string;
      gpa: number;
      credits: number;
      status: string;
    }>;
  };
  financial: {
    totalFees: number;
    paidAmount: number;
    remainingBalance: number;
    nextPaymentDue: string;
  };
  nextSessions: Array<{
    id: string;
    title: string;
    date: string;
    startTime: string;
    // ... add others if needed
  }>;
}

interface OverviewTabProps {
  studentProfile: StudentProfileData;
  formatCurrency: (amount: number) => string;
  formatSessionDate: (date: string) => string;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({ studentProfile, formatCurrency, formatSessionDate }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Academic Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Progression Académique
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Crédits complétés</span>
                  <span>{studentProfile.academics.completedCredits}/{studentProfile.academics.totalCredits}</span>
                </div>
                <Progress value={(studentProfile.academics.completedCredits / studentProfile.academics.totalCredits) * 100} />
              </div>
              <div className="grid grid-cols-3 gap-4 text-center">
                {studentProfile.academics.semesters.map((semester, index) => (
                  <div key={index} className="p-3 ...">
                    {/* TypeScript now knows 'semester' has .name, .gpa, and .status */}
                    <div className="font-medium text-xs text-slate-500 uppercase">{semester.name}</div>
                    <div className="text-lg font-bold text-blue-600">{semester.gpa}/20</div>
                    <Badge size='sm' className="[&>span]:!text-[10px]" value={semester.status} label={semester.status} icon={CheckCircle} />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Financial Situation Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <DollarSign className="w-5 h-5 mr-2" />
              Situation Financière
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Frais totaux</span>
                <span className="font-semibold">{formatCurrency(studentProfile.financial.totalFees)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Montant payé</span>
                <span className="font-semibold text-green-600">{formatCurrency(studentProfile.financial.paidAmount)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Solde restant</span>
                <span className="font-semibold text-red-600">{formatCurrency(studentProfile.financial.remainingBalance)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Next Deadlines & Sessions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatCard
          title="Paiement Scolarité"
          value={formatCurrency(studentProfile.financial.remainingBalance)}
          icon={Calendar}
          variant="warning"
          compact
        >
          <div className="text-xs text-gray-500 mt-1">
            Échéance: {new Date(studentProfile.financial.nextPaymentDue).toLocaleDateString('fr-FR')}
          </div>
        </StatCard>

        <StatCard
          title="Prochaine Session"
          value={studentProfile.nextSessions.length > 0 ? studentProfile.nextSessions[0].title : "Aucune"}
          icon={Clock}
          variant="info"
          compact
        >
          {studentProfile.nextSessions.length > 0 && (
            <div className="mt-1 flex items-center justify-between">
              <div className="text-xs text-gray-500">
                {formatSessionDate(studentProfile.nextSessions[0].date)} • {studentProfile.nextSessions[0].startTime}
              </div>
              <Button size="sm" variant="link" className="h-auto p-0 text-blue-600 text-xs">Détails</Button>
            </div>
          )}
        </StatCard>
      </div>
    </div>
  );
};