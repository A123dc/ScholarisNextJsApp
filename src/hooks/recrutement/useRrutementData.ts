import { useCallback, useEffect, useState } from "react";
import { GetJobOffersList, getRecrutementDetail } from "@/actions/recruitmentAction";
import { IGetJobOffer, Pagination, RecruitmentResponse } from "@/types/recrutementTypes"; 

// État stocké par le hook
interface JobOffersListState {
    items: IGetJobOffer[];
    pagination: Pagination | null;
}

const defaultState: JobOffersListState = {
    items: [],
    pagination: null,
};

export function useJobOffersList() {
    // 1. État des données
    const [data, setData] = useState<JobOffersListState>(defaultState); 
    
    // 2. État du chargement/erreur
    const [loading, setLoading] = useState<boolean>(true); // Commence à true pour le premier chargement
    const [error, setError] = useState<string | null>(null);

    // Fonction de récupération principale
    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        
        try {
            const result = await GetJobOffersList();
            
            if (result.code === "success" && result.data) { 
                const body = result.data.body;
                
                setData({
                    items: body.items,
                    pagination: body.pagination,
                });

            } else {
                const errorMessage = result.error as string; 
                setError(errorMessage || "Erreur lors de la récupération des offres.");
                setData(defaultState); // Nettoyer les données en cas d'erreur
            }
        } catch (err) {
            console.error("-->useJobOffersList.error", err);
            setError("Erreur inattendue lors de la communication.");
            setData(defaultState);
        } finally {
            setLoading(false);
        }
    }, []); // Dépendances vides car l'action ne prend pas de paramètre

    // Déclenchement de la récupération au montage du composant
    useEffect(() => {
        fetchData();
    }, [fetchData]);
    
    // Fonction d'actualisation manuelle (affiche le loading)
    const refresh = useCallback(() => {
        fetchData();
    }, [fetchData]);

    // Rafraîchissement en arrière-plan sans afficher le loading (pour après création/MAJ)
    const refreshSilent = useCallback(async () => {
        try {
            const result = await GetJobOffersList();
            if (result.code === "success" && result.data) {
                const body = result.data.body;
                setData({
                    items: body.items,
                    pagination: body.pagination,
                });
                setError(null);
            }
        } catch (err) {
            console.error("-->useJobOffersList.refreshSilent.error", err);
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        jobs: data.items,
        pagination: data.pagination,
        loading,
        error,
        refresh,
        refreshSilent,
    };
}


// Use the type we just defined
type RecruitmentActionResult = 
  | { code: 'success'; data: RecruitmentResponse; error: null }
  | { code: 'error'; data: null; error: string };

export function useCandidateData(offerCode: string | string[] | undefined) {
  const [data, setData] = useState<RecruitmentResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    console.log("Hook: fetchData triggered for code:", offerCode);

    if (!offerCode || typeof offerCode !== 'string') {
      console.warn("Hook: offerCode is invalid or missing. Current value:", offerCode);
      // If it's missing, we still need to set loading to false 
      // otherwise it shows the loading screen forever
      setLoading(false); 
      return;
    }

    try {
      setLoading(true);
      console.log("Hook: Calling getRecrutementDetail...");
      const result = await getRecrutementDetail(offerCode) as RecruitmentActionResult;
      console.log("Hook: API Result received:", result);

      if (result.code === 'success') {
        setData(result.data);
        setError(null);
      } else {
        setError(result.error);
      }
    } catch (err) {
      console.error("Hook: Catch block error:", err);
      setError("Erreur technique lors de la récupération.");
    } finally {
      setLoading(false);
      console.log("Hook: Loading finished.");
    }
  }, [offerCode]);

  useEffect(() => {
    fetchData();
  }, [offerCode, fetchData]);

  return { data, loading, error, refetch: fetchData };
}