import React, { Suspense, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

interface PageSuspenseProps {
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Composant Suspense wrapper pour les pages
 * Affiche un skeleton de chargement pendant le chargement des données
 */
export function PageSuspense({ children, fallback }: PageSuspenseProps) {
  const defaultFallback = (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
      <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
      <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">
        Chargement...
      </p>
    </div>
  );

  return (
    <Suspense fallback={fallback || defaultFallback}>
      {children}
    </Suspense>
  );
}

/**
 * Skeleton pour les tableaux
 */
export function TableSuspense() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="h-16 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-lg animate-pulse" />
      ))}
    </div>
  );
}

/**
 * Skeleton pour les cartes
 */
export function CardSuspense({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-32 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-lg animate-pulse" />
      ))}
    </div>
  );
}

export default PageSuspense;

