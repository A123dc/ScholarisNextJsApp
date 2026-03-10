import React, { useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { 
  CreditCard, DollarSign, CheckCircle, Download, Loader2, 
  AlertCircle, Wallet, History, ListChecks, Calendar, Info 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import StatCard from '@/components/cards/StatCard';
import Badge from '@/components/custom-ui/Badge';
import CompactContentLayout from '@/layout/CompactContentLayout';
import DialogStudentFinancialViewerModal from '../admin-students/modals/exports/DialogStudentFinancialViewerModal';

import { useStudentFinancialSummary } from '@/hooks/feature/student-schedule/useStudentScheduleData';
interface FinancialTabProps {
  // We only need the user object for the PDF Export identity
  user: any; 
  formatCurrency: (amount: number) => string;
}

export const FinancialTab: React.FC<FinancialTabProps> = ({ user, formatCurrency }) => {
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const { financialData, isLoading, error, refresh } = useStudentFinancialSummary();
  

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
        <p className="text-sm text-muted-foreground">Chargement des données financières...</p>
      </div>
    );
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

  /**
   * FIX: The modal hook needs 'user_code'. 
   * We get this from the first payment in the list or the user prop.
   */
  const studentDataForModal = {
    ...user, // Keep existing fields
    user_code: financialData.paiements?.[0]?.student_user_code || user?.user_code,
    first_name: user?.first_name || user?.name?.split(' ')[0] || "Étudiant",
    last_name: user?.last_name || user?.name?.split(' ')[1] || ""
  };

  const paymentProgress = financialData.total_due > 0 
    ? Math.round((financialData.total_paid / financialData.total_due) * 100) 
    : 0;

  return (
    <div className="space-y-6">
      {/* 1. TOP SUMMARY: IFinancialSummaryBody (totals) */}
      <CompactContentLayout
        title="Résumé Financier"
        icon={<Wallet size={18} />}
        actions={
          <Button 
            variant="outline" 
            size="sm"
            className="flex items-center gap-2 h-8 text-xs"
            onClick={() => setIsViewerOpen(true)}
          >
            <Download size={14} />
            Exporter PDF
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
        <div className="space-y-3">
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
                      <p className="text-[10px] text-muted-foreground uppercase">À payer</p>
                      <p className="text-sm font-semibold">{formatCurrency(debt.amount_due)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-muted-foreground uppercase">Déjà versé</p>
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
                
                <div className="mt-2 pt-2 border-t border-solid flex justify-between items-center text-[10px]">
                   <span className="text-muted-foreground">
                    Date limite: <span className="font-medium text-slate-700">{new Date(debt.due_date).toLocaleDateString('fr-FR')}</span>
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
        <div className="space-y-2">
          {financialData.paiements?.length > 0 ? (
            financialData.paiements.map((payment) => (
              <StatCard
                key={payment.payment_code}
                title={`Réf: ${payment.reference}`}
                value={formatCurrency(payment.amount)}
                icon={payment.payment_method === 'ESPECES' ? DollarSign : CreditCard}
                variant="success"
                compact
                className="w-full"
              >
                <div className="mt-2 space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Calendar size={12} /> {new Date(payment.payment_date).toLocaleDateString('fr-FR')}
                    </span>
                    <Badge 
                      size="xs" 
                      value="PAID" 
                      label={payment.payment_method} 
                      icon={CheckCircle}
                    />
                  </div>
                </div>
              </StatCard>
            ))
          ) : (
            <p className="text-center py-10 text-sm text-muted-foreground italic">
              Aucun paiement enregistré pour le moment.
            </p>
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


































// import React, { useState } from 'react';
// import { Progress } from '@/components/ui/progress';
// import { 
//   CreditCard, DollarSign, CheckCircle, Download, Loader2, 
//   AlertCircle, Wallet, History, ListChecks, Calendar, Info 
// } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import StatCard from '@/components/cards/StatCard';
// import Badge from '@/components/custom-ui/Badge';
// import CompactContentLayout from '@/layout/CompactContentLayout';
// import DialogStudentFinancialViewerModal from '../admin-students/modals/exports/DialogStudentFinancialViewerModal';

// import { useStudentFinancialSummary } from '@/hooks/feature/student-schedule/useStudentFinancialData';

// interface FinancialTabProps {
//   studentProfile: any;
//   formatCurrency: (amount: number) => string;
// }

// export const FinancialTab: React.FC<FinancialTabProps> = ({ studentProfile, formatCurrency }) => {
//   const [isViewerOpen, setIsViewerOpen] = useState(false);
//   const { financialData, isLoading, error, refresh } = useStudentFinancialSummary();

//   if (isLoading) {
//     return (
//       <div className="flex flex-col items-center justify-center py-20">
//         <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
//         <p className="text-sm text-muted-foreground">Chargement des données financières...</p>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="p-4">
//         <div className="flex flex-col items-center py-10 text-center border border-destructive/50 bg-destructive/5 rounded-lg">
//           <AlertCircle className="h-10 w-10 text-destructive mb-3" />
//           <p className="font-medium text-destructive mb-4">{error}</p>
//           <Button variant="outline" onClick={refresh}>Réessayer</Button>
//         </div>
//       </div>
//     );
//   }

//   if (!financialData) return null;

//   const paymentProgress = financialData.total_due > 0 
//     ? Math.round((financialData.total_paid / financialData.total_due) * 100) 
//     : 0;

//   return (
//     <div className="space-y-6">
//       {/* 1. TOP SUMMARY: IFinancialSummaryBody (totals) */}
//       <CompactContentLayout
//         title="Résumé Financier"
//         icon={<Wallet size={18} />}
//         actions={
//           <Button 
//             variant="outline" 
//             size="sm"
//             className="flex items-center gap-2 h-8 text-xs"
//             onClick={() => setIsViewerOpen(true)}
//           >
//             <Download size={14} />
//             Exporter PDF
//           </Button>
//         }
//       >
//         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
//           <StatCard title="Frais totaux" value={formatCurrency(financialData.total_due)} variant="info" compact />
//           <StatCard title="Montant payé" value={formatCurrency(financialData.total_paid)} variant="success" compact />
//           <StatCard title="Solde restant" value={formatCurrency(financialData.remaining_balance)} variant="danger" compact />
//           {/* <StatCard title="Crédit disponible" value={formatCurrency(financialData.available_credit)} variant="warning" compact /> */}
//         </div>

//         {/* <div className="mt-6 px-1">
//           <div className="flex justify-between text-xs mb-1.5 font-medium">
//             <span className="text-muted-foreground">Progression des paiements</span>
//             <span className="text-primary">{paymentProgress}%</span>
//           </div>
//           <Progress value={paymentProgress} className="h-2" />
//         </div> */}
//       </CompactContentLayout>

//       {/* 2. DEBTS LIST: Mapping IDebt[] */}
//       <CompactContentLayout
//         title="Détails des Échéances"
//         icon={<ListChecks size={18} />}
//         description="Suivi des tranches et frais académiques"
//       >
//         <div className="space-y-3">
//           {financialData.debts?.length > 0 ? (
//             financialData.debts.map((debt) => (
//               <div key={debt.debt_code} className="group p-2 border rounded-lg hover:border-primary/50 transition-colors bg-white">
//                 <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
//                   <div className="flex items-start gap-3">
//                     <div className="p-2 bg-slate-100 rounded text-slate-600">
//                       <Calendar size={16} />
//                     </div>
//                     <div>
//                       <h4 className="text-sm font-bold text-slate-800">{debt.title}</h4>
//                       {/* <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
//                          Code: {debt.installment_code} • {debt.type_code}
//                       </p> */}
//                     </div>
//                   </div>

//                   <div className="grid grid-cols-2 md:flex md:items-center gap-4 md:gap-8">
//                     <div className="text-right">
//                       <p className="text-[10px] text-muted-foreground uppercase">À payer</p>
//                       <p className="text-sm font-semibold">{formatCurrency(debt.amount_due)}</p>
//                     </div>
//                     <div className="text-right">
//                       <p className="text-[10px] text-muted-foreground uppercase">Déjà versé</p>
//                       <p className="text-sm font-semibold text-success">{formatCurrency(debt.amount_paid)}</p>
//                     </div>
//                     <div className="flex items-center gap-2">
//                        {/* <Badge 
//                         size="sm" 
//                         value={debt.status_code} 
//                         label={debt.status_code === 'PAID' ? 'Soldé' : 'Impayé'} 
//                         variant={debt.status_code === 'PAID' ? 'success' : 'danger'}
//                       /> */}
//                       <Badge 
//                         size="xs" 
//                         value={debt.status_code} 
//                         label={debt.status_code === 'PAID' ? 'SOLDÉ' : 'À RÉGLER'} 
//                       />
//                     </div>
//                   </div>
//                 </div>
                
//                 <div className="mt-2 pt-2 border-t border-solid flex justify-between items-center text-[10px]">
//                    <span className="text-muted-foreground">
//                     Date limite: <span className="font-medium text-slate-700">{new Date(debt.due_date).toLocaleDateString('fr-FR')}</span>
//                    </span>
//                    {debt.paid_date && (
//                      <span className="text-success font-medium italic">
//                        Réglé le: {new Date(debt.paid_date).toLocaleDateString('fr-FR')}
//                      </span>
//                    )}
//                 </div>
//               </div>
//             ))
//           ) : (
//             <div className="text-center py-6 border-2 border-dashed rounded-lg text-muted-foreground text-sm">
//               Aucune dette ou tranche trouvée.
//             </div>
//           )}
//         </div>
//       </CompactContentLayout>

//       {/* 3. PAYMENTS HISTORY: Mapping IPayment[] */}
//       <CompactContentLayout
//         title="Historique des Paiements"
//         icon={<History size={18} />}
//         description="Transactions et versements effectués"
//       >
//         <div className="space-y-2">
//           {financialData.paiements?.length > 0 ? (
//             financialData.paiements.map((payment) => (
//               <StatCard
//                 key={payment.payment_code}
//                 title={`Réf: ${payment.reference}`}
//                 value={formatCurrency(payment.amount)}
//                 icon={payment.payment_method === 'ESPECES' ? DollarSign : CreditCard}
//                 variant="success"
//                 compact
//                 className="w-full"
//               >
//                 <div className="mt-2 space-y-1.5">
//                   <div className="flex items-center justify-between text-sm">
//                     <span className="text-muted-foreground flex items-center gap-1">
//                       <Calendar size={12} /> {new Date(payment.payment_date).toLocaleDateString('fr-FR')}
//                     </span>
//                     {/* <span className="font-medium bg-slate-100 px-2 py-0.5 rounded text-slate-600 uppercase">
//                       {payment.payment_method}
//                     </span> */}
//                     <Badge 
//                       size="xs" 
//                       value="PAID" 
//                       label={payment.payment_method} 
//                       icon={CheckCircle}
//                     />
//                   </div>
                  
//                   {/* <div className="flex items-center justify-between pt-1 border-t border-slate-100">
//                     <span className="text-[10px] text-muted-foreground italic">
//                       Enregistré par: {payment.recorded_by_user_code}
//                     </span>
//                     <Badge 
//                       size="sm" 
//                       value="DONE" 
//                       label="Confirmé" 
//                       icon={CheckCircle} 
//                       className="[&>span]:!text-[10px]" 
//                     />
//                   </div> */}
//                   {/* <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px]">
//                     <span className="text-muted-foreground italic">
//                       Caissier: <span className="text-slate-600 font-medium">{payment.recorded_by_user_code}</span>
//                     </span>
//                     <span className="text-slate-400">ID: {payment.payment_code}</span>
//                   </div> */}
//                 </div>
//               </StatCard>
//             ))
//           ) : (
//             <p className="text-center py-10 text-sm text-muted-foreground italic">
//               Aucun paiement enregistré pour le moment.
//             </p>
//           )}
//         </div>
//       </CompactContentLayout>

//       <DialogStudentFinancialViewerModal 
//         isOpen={isViewerOpen} 
//         onClose={() => setIsViewerOpen(false)} 
//         student={studentProfile} 
//       />
//     </div>
//   );
// };