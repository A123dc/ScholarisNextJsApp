# Exemples d'utilisation de Suspense avec TanStack Query

## Exemple 1: Page avec Suspense Boundary

### Fichier: `src/app/(admin)/dashboard/admin/teachers/page.tsx`

```typescript
'use client'

import { Suspense } from "react";
import { PageSuspense, TableSuspense } from "@/components/common/PageSuspense";
import { useTeacherDataQuery } from "@/hooks/feature/teachers/useTeacherDataQuery";
import TeacherTab from "@/components/features/teachers/TeacherTab";

// Composant qui utilise le hook TanStack Query
function TeachersContent() {
  const { data: teachers, isLoading, error } = useTeacherDataQuery();
  
  if (error) {
    return <div>Erreur: {error.message}</div>;
  }
  
  return (
    <TeacherTab 
      teachers={teachers || []}
      // ... autres props
    />
  );
}

// Page principale avec Suspense
export default function TeachersPage() {
  return (
    <>
      <PageHeader title="Gestion des Enseignants" />
      
      <PageSuspense fallback={<TableSuspense />}>
        <TeachersContent />
      </PageSuspense>
    </>
  );
}
```

## Exemple 2: Multiple Suspense Boundaries

Pour charger différentes sections indépendamment :

```typescript
'use client'

import { Suspense } from "react";
import { PageSuspense, CardSuspense } from "@/components/common/PageSuspense";
import { useTeacherDataQuery } from "@/hooks/feature/teachers/useTeacherDataQuery";
import { useUserListQuery } from "@/hooks/feature/users/useUserDataQuery";

function TeachersSection() {
  const { data: teachers } = useTeacherDataQuery();
  return <div>{/* Afficher les enseignants */}</div>;
}

function UsersSection() {
  const { data: users } = useUserListQuery();
  return <div>{/* Afficher les utilisateurs */}</div>;
}

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <Suspense fallback={<CardSuspense count={4} />}>
        <TeachersSection />
      </Suspense>
      
      <Suspense fallback={<TableSuspense />}>
        <UsersSection />
      </Suspense>
    </div>
  );
}
```

## Exemple 3: Avec Error Boundaries

```typescript
'use client'

import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { PageSuspense } from "@/components/common/PageSuspense";
import { useTeacherDataQuery } from "@/hooks/feature/teachers/useTeacherDataQuery";

function ErrorFallback({ error }: { error: Error }) {
  return (
    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
      <h2 className="text-red-800 font-semibold">Erreur</h2>
      <p className="text-red-600">{error.message}</p>
    </div>
  );
}

function TeachersContent() {
  const { data: teachers } = useTeacherDataQuery();
  return <div>{/* Contenu */}</div>;
}

export default function TeachersPage() {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <PageSuspense>
        <TeachersContent />
      </PageSuspense>
    </ErrorBoundary>
  );
}
```

## Avantages de Suspense

1. **Streaming SSR** : Les pages peuvent être rendues progressivement
2. **Meilleure UX** : Affichage immédiat du skeleton pendant le chargement
3. **Code plus propre** : Pas besoin de gérer manuellement les états de loading
4. **Performance** : Chargement parallèle de plusieurs sections

## Bonnes Pratiques

1. **Utiliser Suspense au niveau des pages** : Envelopper les composants qui chargent des données
2. **Skeletons spécifiques** : Créer des skeletons adaptés à chaque type de contenu
3. **Error Boundaries** : Toujours combiner avec Error Boundaries pour gérer les erreurs
4. **Multiple boundaries** : Séparer les sections indépendantes pour un chargement parallèle

