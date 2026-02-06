# Exemple de Migration vers TanStack Query

## Exemple 1: Migration de `useTeacherData`

### Fichier: `src/app/(admin)/dashboard/admin/teachers/page.tsx`

### ❌ Avant (Hook Custom)
```typescript
import { useTeacherData } from "@/hooks/feature/teachers/useTeacherData";

export default function TeachersPage() {
  const { loading, refresh, teachers, applications } = useTeacherData();
  
  return (
    <div>
      {loading && <p>Chargement...</p>}
      {teachers.map(teacher => (
        <div key={teacher.id}>{teacher.name}</div>
      ))}
    </div>
  );
}
```

### ✅ Après (TanStack Query)
```typescript
import { useTeacherDataQuery } from "@/hooks/feature/teachers/useTeacherDataQuery";

export default function TeachersPage() {
  const { data: teachers, isLoading, error, refetch } = useTeacherDataQuery();
  
  if (isLoading) return <p>Chargement...</p>;
  if (error) return <p>Erreur: {error.message}</p>;
  
  return (
    <div>
      {teachers?.map(teacher => (
        <div key={teacher.id}>{teacher.name}</div>
      ))}
    </div>
  );
}
```

## Exemple 2: Migration de `useCoursData`

### Fichier: `src/app/(admin)/dashboard/teacher/page.tsx`

### ❌ Avant
```typescript
import { useCoursData } from "@/hooks/feature/cours/useCoursData";

export default function TeacherPage() {
  const { 
    teacherCoures, 
    isTeacherCoursesLoading, 
    error, 
    refresh 
  } = useCoursData();
  
  // ...
}
```

### ✅ Après
```typescript
import { useCoursDataQuery } from "@/hooks/feature/cours/useCoursDataQuery";

export default function TeacherPage() {
  const { 
    data: teacherCoures, 
    isLoading: isTeacherCoursesLoading, 
    error, 
    refetch: refresh 
  } = useCoursDataQuery();
  
  // Les données sont automatiquement mises en cache
  // Pas besoin de refetch manuel si les données sont fraîches (< 5 min)
}
```

## Exemple 3: Invalidation du Cache après Mutation

### ❌ Avant
```typescript
const handleCreateTeacher = async (data) => {
  await createTeacher(data);
  refresh(); // Force un nouveau fetch
};
```

### ✅ Après
```typescript
import { useInvalidateTeachers } from "@/hooks/feature/teachers/useTeacherDataQuery";

const handleCreateTeacher = async (data) => {
  await createTeacher(data);
  invalidateTeachers(); // Invalide le cache, TanStack Query refetch automatiquement
};
```

## Avantages de la Migration

1. **Cache automatique** : Les données sont mises en cache pendant 5 minutes
2. **Moins d'appels API** : Si les données sont en cache et fraîches, pas de nouvel appel
3. **Gestion d'erreur améliorée** : Retry automatique et gestion d'erreur centralisée
4. **Loading states** : `isLoading`, `isFetching`, `isRefetching` disponibles séparément
5. **Background updates** : Les données peuvent être rafraîchies en arrière-plan

## Notes Importantes

- Les anciens hooks continuent de fonctionner (pas de breaking change)
- Migration progressive possible
- Les deux systèmes peuvent coexister pendant la transition

