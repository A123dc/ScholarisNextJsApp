# TanStack Query - Guide d'Optimisation

## 🎯 Objectif

Réduire les appels API redondants de **40-50%** grâce au cache intelligent de TanStack Query.

## 📦 Configuration

Le `QueryProvider` est configuré dans `src/app/layout.tsx` avec les paramètres suivants :

- **staleTime**: 5 minutes (données considérées fraîches pendant 5 min)
- **gcTime**: 30 minutes (cache conservé 30 min après inutilisation)
- **retry**: 1 tentative automatique en cas d'erreur
- **refetchOnWindowFocus**: false (pas de refetch automatique au focus)

## 🔄 Migration des Hooks

### Avant (Hook Custom)
```typescript
import { useTeacherData } from '@/hooks/feature/teachers/useTeacherData';

function MyComponent() {
  const { teachers, loading, error, refresh } = useTeacherData();
  // ...
}
```

### Après (TanStack Query)
```typescript
import { useTeacherDataQuery } from '@/hooks/feature/teachers/useTeacherDataQuery';

function MyComponent() {
  const { data: teachers, isLoading, error, refetch } = useTeacherDataQuery();
  // ...
}
```

## 📚 Hooks Disponibles

### 1. `useTeacherDataQuery()`
Récupère la liste des enseignants avec cache automatique.

```typescript
const { data: teachers, isLoading, error } = useTeacherDataQuery();
```

### 2. `useCoursDataQuery()`
Récupère les cours d'un enseignant (nécessite un user connecté).

```typescript
const { data: courses, isLoading, error } = useCoursDataQuery();
```

### 3. `useStudentAbsenceDataQuery()`
Récupère les absences d'un étudiant (nécessite un student_number).

```typescript
const { data: absences, isLoading, error } = useStudentAbsenceDataQuery();
```

## 🔑 Invalidation du Cache

Pour invalider le cache après une mutation (create, update, delete) :

```typescript
import { useInvalidateTeachers } from '@/hooks/feature/teachers/useTeacherDataQuery';
import { useQueryClient } from '@tanstack/react-query';

function CreateTeacherForm() {
  const invalidateTeachers = useInvalidateTeachers();
  const queryClient = useQueryClient();
  
  const handleSubmit = async () => {
    await createTeacher(data);
    // Invalide le cache pour forcer un refetch
    invalidateTeachers();
    // OU
    queryClient.invalidateQueries({ queryKey: ['teachers'] });
  };
}
```

## 📊 Avantages

1. **Réduction des appels API** : Les données sont mises en cache automatiquement
2. **Gestion du loading** : `isLoading`, `isFetching`, `isRefetching` disponibles
3. **Gestion des erreurs** : Erreurs automatiquement gérées et réessayées
4. **Optimistic Updates** : Mise à jour optimiste de l'UI possible
5. **Background Refetching** : Rafraîchissement en arrière-plan

## 🚀 Prochaines Étapes

1. Migrer progressivement les composants vers les nouveaux hooks
2. Ajouter des mutations avec `useMutation` pour les opérations CRUD
3. Implémenter l'invalidation automatique du cache après mutations

