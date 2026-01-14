# Dashboard Hook - useDashboardData

Custom hook pour gérer les données du tableau de bord (dashboard) depuis le backend.

## Installation

```typescript
import { useDashboardData } from '@/hooks/feature/dashboard';
```

## Utilisation

### Exemple Basique

```typescript
'use client'

import { useDashboardData } from '@/hooks/feature/dashboard';
import { useEffect } from 'react';

function DashboardPage() {
  const {
    // Données
    directorData,
    financialData,
    academicData,
    teacherData,
    studentData,

    // États de chargement
    loading,
    isLoading,

    // Erreur
    error,

    // Fonctions de chargement
    loadDirectorData,
    loadFinancialData,
    loadAcademicData,
    loadTeacherData,
    loadStudentData,
    loadAllDashboardData,
    refreshData,
  } = useDashboardData();

  // Charger toutes les données au montage du composant
  useEffect(() => {
    loadAllDashboardData();
  }, [loadAllDashboardData]);

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  if (error) {
    return <div>Erreur: {error}</div>;
  }

  return (
    <div>
      {directorData && (
        <div>
          <h2>Données Director</h2>
          <p>Total étudiants: {directorData.effectifs.total_etudiants_inscrits}</p>
          <p>Taux de réussite: {directorData.performance_academique.taux_reussite_moyen_annee_precedente}%</p>
        </div>
      )}
    </div>
  );
}
```

### Charger des Données Spécifiques

```typescript
'use client'

import { useDashboardData } from '@/hooks/feature/dashboard';
import { useEffect } from 'react';

function DirectorDashboard() {
  const { directorData, loading, loadDirectorData } = useDashboardData();

  useEffect(() => {
    loadDirectorData();
  }, [loadDirectorData]);

  if (loading.director) {
    return <div>Chargement des données director...</div>;
  }

  return (
    <div>
      {/* Afficher les données director */}
    </div>
  );
}
```

### Rafraîchir des Données Spécifiques

```typescript
'use client'

import { useDashboardData } from '@/hooks/feature/dashboard';
import { Button } from '@/components/ui/button';

function DashboardWithRefresh() {
  const {
    directorData,
    loading,
    refreshData
  } = useDashboardData();

  const handleRefresh = async () => {
    await refreshData('director');
  };

  return (
    <div>
      <Button
        onClick={handleRefresh}
        disabled={loading.director}
      >
        Rafraîchir les données
      </Button>

      {directorData && (
        <div>
          {/* Afficher les données */}
        </div>
      )}
    </div>
  );
}
```

## API

### États de Données

- `directorData`: `IDirectorDataFromManagementDashboard | null` - Données du dashboard director
- `financialData`: `any` - Données du dashboard financier
- `academicData`: `any` - Données du dashboard académique
- `teacherData`: `any` - Données du dashboard enseignant
- `studentData`: `any` - Données du dashboard étudiant

### États de Chargement

- `loading`: `DashboardLoadingState` - Objet contenant l'état de chargement pour chaque type de données
  - `loading.director`: `boolean`
  - `loading.financial`: `boolean`
  - `loading.academic`: `boolean`
  - `loading.teacher`: `boolean`
  - `loading.student`: `boolean`
- `isLoading`: `boolean` - Vrai si au moins un type de données est en cours de chargement

### États d'Erreur

- `error`: `string | null` - Message d'erreur global

### Fonctions de Chargement

- `loadDirectorData()`: `Promise<IDirectorDataFromManagementDashboard | null>` - Charge les données director
- `loadFinancialData()`: `Promise<any>` - Charge les données financières
- `loadAcademicData()`: `Promise<any>` - Charge les données académiques
- `loadTeacherData()`: `Promise<any>` - Charge les données enseignant
- `loadStudentData()`: `Promise<any>` - Charge les données étudiant
- `loadAllDashboardData()`: `Promise<void>` - Charge toutes les données en parallèle
- `refreshData(type: DashboardDataType)`: `Promise<any>` - Rafraîchit un type de données spécifique

### Types

```typescript
type DashboardDataType = 'director' | 'financial' | 'academic' | 'teacher' | 'student';

interface DashboardLoadingState {
  director: boolean;
  financial: boolean;
  academic: boolean;
  teacher: boolean;
  student: boolean;
}
```

## Gestion des Erreurs

Le hook gère automatiquement les erreurs et affiche des toasts d'erreur appropriés. Chaque fonction de chargement retourne `null` en cas d'erreur.

```typescript
const { loadDirectorData, error } = useDashboardData();

const fetchData = async () => {
  const data = await loadDirectorData();

  if (data === null) {
    console.log('Erreur lors du chargement');
    // Un toast d'erreur a déjà été affiché
  } else {
    console.log('Données chargées:', data);
  }
};
```

## Notes

- Toutes les fonctions de chargement sont mémorisées avec `useCallback` pour éviter les re-renders inutiles
- Les états de chargement sont gérés indépendamment pour chaque type de données
- Les erreurs sont affichées automatiquement via le système de toast
- La fonction `loadAllDashboardData()` charge toutes les données en parallèle pour optimiser les performances
