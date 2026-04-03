'use client'

import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle2, 
  BarChart3, 
  ChevronRight, 
  Loader2
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import StatCard from '@/components/cards/StatCard';
import { 
  useAverageRate, 
  useDropoutRate, 
  useSuccessRate, 
  useDifficultCourses 
} from '@/hooks/feature/dashboard/useDashboardData';

const PerformanceMetrics: React.FC = () => {
  // Récupération de toutes les données via les hooks API
  const { data: successData, loading: successLoading, error: successError } = useSuccessRate();
  const { data: avgData, loading: avgLoading, error: avgError } = useAverageRate();
  const { data: dropoutData, loading: dropoutLoading, error: dropoutError } = useDropoutRate();
  const { data: difficultData, loading: difficultLoading, error: difficultError } = useDifficultCourses();

  const getStatusBadge = (value: number, seuil: number, inverse = false) => {
    if (inverse) {
      return value <= seuil ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
    }
    return value >= seuil ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
      {/* Card 1: Taux de Réussite Global */}
      <StatCard
        title={successData?.name || "Taux de Réussite"}
        value={successLoading ? "..." : `${successData?.value}%`}
        variant={!successData ? 'info' : successData.value >= 75 ? 'success' : 'warning'}
        icon={(successData?.trend ?? 0) >= 0 ? TrendingUp : TrendingDown}
        compact
      >
        {successLoading ? (
          <div className="flex items-center gap-2 mt-2">
            <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Chargement...</span>
          </div>
        ) : successError ? (
          <p className="text-xs text-destructive mt-2">Données non disponibles</p>
        ) : (
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <p className="text-current">
                Précédent: {successData?.previousYear}%
              </p>
              <Badge className={getStatusBadge(successData?.value || 0, 75)}>
                {(successData?.trend ?? 0) >= 0 ? (
                  <TrendingUp className="h-3 w-3 mr-1" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1" />
                )}
                {Math.abs(successData?.trend || 0)}%
              </Badge>
            </div>
            {successData?.description && (
              <p className="text-xs leading-tight line-clamp-1">
                {successData.description}
              </p>
            )}
          </div>
        )}
      </StatCard>

      {/* Card 2: Moyenne Générale */}
      <StatCard
        title={avgData?.name || "Moyenne Générale"}
        value={avgLoading ? "..." : `${avgData?.value}/20`}
        variant="info"
        icon={BarChart3}
        compact
      >
        <div className="space-y-3">
          {avgLoading ? (
            <div className="flex gap-1 h-12 items-end mt-2 animate-pulse">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex-1 bg-slate-200 rounded-t h-full" />
              ))}
            </div>
          ) : avgError ? (
            <div className="h-12 flex items-center justify-center border border-dashed rounded mt-2">
              <p className="text-xs text-destructive">Données non disponibles</p>
            </div>
          ) : (
            <div className="flex gap-1 h-12 items-end mt-2">
              {avgData?.distribution.map((val, idx) => {
                const maxVal = Math.max(...avgData.distribution, 1);
                const heightPercentage = (val / maxVal) * 100;
                
                return (
                  <div
                    key={idx}
                    className="flex-1 bg-blue-500 rounded-t transition-all duration-500 ease-out"
                    style={{ height: `${val === 0 ? 2 : heightPercentage}%` }}
                    title={`${val} étudiants`}
                  />
                );
              })}
            </div>
          )}
          <div className="flex justify-between items-center">
            <p className="opacity-75">Distribution par tranche de notes</p>
          </div>
        </div>
      </StatCard>

      {/* Card 3: Taux d'Abandon */}
      <StatCard
        title={dropoutData?.name || "Taux d'Abandon"}
        value={dropoutLoading ? "..." : `${dropoutData?.value}%`}
        variant={dropoutData && dropoutData.value > dropoutData.threshold ? 'danger' : 'success'}
        icon={dropoutData && dropoutData.value > dropoutData.threshold ? AlertTriangle : CheckCircle2}
        compact
      >
        {dropoutLoading ? (
         <div className="flex items-center gap-2 mt-2">
            <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Chargement...</span>
          </div>
        ) : dropoutError ? (
          <p className="text-[10px] text-destructive mt-2">Données non disponibles</p>
        ) : (
          <div className="space-y-1">
            <div className="flex justify-between mb-1 items-center">
              <span>Seuil de tolérance:</span>
              <Badge className={getStatusBadge(dropoutData?.value || 0, dropoutData?.threshold || 0, true)}>
                {dropoutData?.threshold}%
              </Badge>
            </div>
            
            {/* breakdown par niveau (L1, L2,...) */}
            <div className="space-y-1 text-current border-t border-white/10 pt-1">
              {dropoutData?.breakdown && Object.entries(dropoutData.breakdown).length > 0 ? (
                Object.entries(dropoutData.breakdown).map(([level, val]) => (
                  <div key={level} className="flex justify-between items-center opacity-85">
                    <span>Taux {level}:</span>
                    <span className="font-medium">{val}%</span>
                  </div>
                ))
              ) : (
                <p className="text-[10px] italic">Aucun détail par niveau...</p>
              )}
            </div>

            {dropoutData?.description && (
              <p className=" mt-1 border-white/5 pt-1">
                {dropoutData.description}
              </p>
            )}
          </div>
        )}
      </StatCard>

      {/* Card 4: UE en Difficulté */}
      <StatCard
        title={difficultData?.name || "UE en Difficulté"}
        value={difficultLoading ? "..." : (difficultData?.value ?? 0)}
        variant={(difficultData?.value ?? 0) > 0 ? 'danger' : 'success'}
        icon={AlertTriangle}
        compact
      >
        {difficultLoading ? (
          <div className="flex items-center gap-2 mt-2">
            <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Chargement...</span>
          </div>
        ) : difficultError ? (
          <p className="text-xs text-destructive mt-2">Données non disponibles</p>
        ) : (
          <div className="space-y-2">
            <p>
              {difficultData?.description || "Unités avec taux d'échec élevé"}
            </p>
            
            {/* Aperçu des codes UE si disponibles */}
            <div className="flex flex-wrap gap-1">
              {difficultData?.details && difficultData.details.length > 0 ? (
                difficultData.details.slice(0, 3).map((ue) => (
                  <Badge key={ue.code} variant="outline" className="border-none">
                    {ue.code}
                  </Badge>
                ))
              ) : (
                <span className="text-[10px] italic opacity-75">Aucune UE critique...</span>
              )}
            </div>

            <Button 
              variant="link" 
              className="p-0 h-auto text-current font-medium hover:no-underline text-xs flex items-center"
              disabled={(difficultData?.value ?? 0) === 0}
            >
              Voir le rapport <ChevronRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
        )}
      </StatCard>
    </div>
  );
};

export default PerformanceMetrics;