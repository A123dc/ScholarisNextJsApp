export interface IDirectorDataFromManagementDashboard {
  effectifs: {
    total_etudiants_inscrits: number;
    enregistrement_total_etudiants: number;
    taux_remplissage: number;
    evolution_5_ans: {
      year: string;
      effectif: number;
    }[];
    repartition_geographique: {
      region: string;
      nombre: number;
    }[];
  };
  performance_academique: {
    taux_reussite_moyen_annee_precedente: number;
  };
  sante_financiere: {
    taux_recouvrement_global: number;
  };
  ressources_humaines: {
    ratio_etudiants_enseignant_permanent: number;
  };
}