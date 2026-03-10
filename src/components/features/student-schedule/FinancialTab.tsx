import React, { useState } from 'react';
import {
  CreditCard, DollarSign, CheckCircle, Download,
  AlertCircle, Wallet, History, ListChecks, Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import StatCard from '@/components/cards/StatCard';
import Badge from '@/components/custom-ui/Badge';
import CompactContentLayout from '@/layout/CompactContentLayout';
import DialogStudentFinancialViewerModal from '../admin-students/modals/exports/DialogStudentFinancialViewerModal';
import { useStudentFinancialSummary } from '@/hooks/feature/student-schedule/useStudentScheduleData';
import FinancialSkeleton from './FinancialSkeleton';
import { IGetStudentDetail } from '@/types/userType';


// interface FinancialTabProps {
//   user: any;
//   formatCurrency: (amount: number) => string;
// }
interface FinancialTabProps {
  userCode: string; // Renamed from 'user' to be more descriptive
  formatCurrency: (amount: number) => string;
}

export const FinancialTab: React.FC<FinancialTabProps> = ({ userCode, formatCurrency }) => {
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const { financialData, isLoading, error, refresh } = useStudentFinancialSummary();



  if (isLoading) {
    return <FinancialSkeleton />;
  }


  if (error) {
    return (
      <div className="p-4">
        <div className="flex flex-col items-center py-10 text-center border border-destructive/50 bg-destructive/5 rounded-lg">
          <AlertCircle className="h-10 w-10 text-destructive mb-3" />
          <p className="font-medium text-destructive mb-4">{error}</p>
          <Button variant="outline" onClick={refresh}>Réessayer</Button>
        </div>
      </div>
    );
  }

  if (!financialData) return null;

  // const studentDataForModal = {
  //   ...user,
  //   user_code: financialData.paiements?.[0]?.student_user_code || user?.user_code,
  //   first_name: user?.first_name || user?.name?.split(' ')[0] || "Étudiant",
  //   last_name: user?.last_name || user?.name?.split(' ')[1] || ""
  // };

// 3. Update how you construct the modal data
 const studentDataForModal = {
  user_code: userCode, // Assuming you renamed the prop to userCode
  first_name: "Étudiant",
  last_name: "",
} as IGetStudentDetail; // Use 'as' to cast the type

  // const paymentProgress = financialData.total_due > 0 
  //   ? Math.round((financialData.total_paid / financialData.total_due) * 100) 
  //   : 0;

  return (
    <div className="space-y-4">
      <CompactContentLayout
        title="Résumé Financier"
        icon={<Wallet size={18} />}
        actions={
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2 h-8"
            onClick={() => setIsViewerOpen(true)}
          >
            <Download size={14} />
            Exporter
          </Button>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <StatCard title="Frais totaux" value={formatCurrency(financialData.total_due)} variant="info" compact />
          <StatCard title="Montant payé" value={formatCurrency(financialData.total_paid)} variant="success" compact />
          <StatCard title="Solde restant" value={formatCurrency(financialData.remaining_balance)} variant="danger" compact />
        </div>

      </CompactContentLayout>

      {/* 2. DEBTS LIST: Mapping IDebt[] */}
      <CompactContentLayout
        title="Détails des Échéances"
        icon={<ListChecks size={18} />}
        description="Suivi des tranches et frais académiques"
      >
        <div className="space-y-2">
          {financialData.debts?.length > 0 ? (
            financialData.debts.map((debt) => (
              <div key={debt.debt_code} className="group p-2 border rounded-lg hover:border-primary/50 transition-colors bg-white">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-slate-100 rounded text-slate-600">
                      <Calendar size={16} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{debt.title}</h4>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:flex md:items-center gap-4 md:gap-8">
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground uppercase">À payer</p>
                      <p className="text-sm font-semibold">{formatCurrency(debt.amount_due)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground uppercase">Déjà versé</p>
                      <p className="text-sm font-semibold text-success">{formatCurrency(debt.amount_paid)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        size="xs"
                        value={debt.status_code}
                        label={debt.status_code === 'PAID' ? 'SOLDÉ' : 'À RÉGLER'}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-2 pt-2 border-t border-solid flex justify-between items-center text-xs">
                  <span className="text-muted-foreground">
                    Date limite: <span className="font-medium">{new Date(debt.due_date).toLocaleDateString('fr-FR')}</span>
                  </span>
                  {debt.paid_date && (
                    <span className="text-success font-medium italic">
                      Réglé le: {new Date(debt.paid_date).toLocaleDateString('fr-FR')}
                    </span>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-6 border-2 border-dashed rounded-lg text-muted-foreground text-sm">
              Aucune dette ou tranche trouvée.
            </div>
          )}
        </div>
      </CompactContentLayout>

      {/* 3. PAYMENTS HISTORY: Mapping IPayment[] */}
      <CompactContentLayout
        title="Historique des Paiements"
        icon={<History size={18} />}
        description="Transactions et versements effectués"
      >
        <div className="space-y-3">
          {financialData.paiements?.length > 0 ? (
            financialData.paiements.map((payment) => (
              <div
                key={payment.payment_code}
                className="flex items-center justify-between p-3 border rounded-lg bg-white hover:border-primary/50 transition-colors"
                // className="group p-2 border rounded-lg hover:border-primary/50 transition-colors bg-white"
              >
                {/* LEFT SIDE: Vertical Stack (Ref + Amount) */}
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-100 rounded text-slate-600">
                    {payment.payment_method === 'ESPECES' ? <DollarSign size={16} /> : <CreditCard size={16} />}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm text-muted-foreground uppercase tracking-wider">
                      Réf: {payment.reference}
                    </span>
                    <span className="text-sm font-semibold">
                      {formatCurrency(payment.amount)}
                    </span>
                  </div>
                </div>

                {/* RIGHT SIDE: Vertical Stack (Date + Badge) */}
                <div className="flex flex-col items-end gap-1.5">
                  <span className="text-sm flex items-center gap-1">
                    <Calendar size={12} />
                    {new Date(payment.payment_date).toLocaleDateString('fr-FR')}
                  </span>
                  <Badge
                    size="xs"
                    value="PAID"
                    label={payment.payment_method}
                    icon={CheckCircle}
                  />
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-10 border-2 border-dashed rounded-xl">
              <p className="text-sm text-muted-foreground italic">
                Aucun paiement enregistré pour le moment.
              </p>
            </div>
          )}
        </div>
      </CompactContentLayout>

      <DialogStudentFinancialViewerModal
        isOpen={isViewerOpen}
        onClose={() => setIsViewerOpen(false)}
        student={studentDataForModal}
      />

    </div>
  );
};
































