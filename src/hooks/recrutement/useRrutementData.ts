import { useCallback, useEffect, useState } from "react";
import { GetJobOffersList } from "@/actions/recruitmentAction";
import { IGetJobOffer, Pagination } from "@/types/recrutementTypes"; 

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
    
    // Fonction d'actualisation manuelle
    const refresh = useCallback(() => {
        fetchData(); 
    }, [fetchData]);


    return {
        jobs: data.items,
        pagination: data.pagination,
        loading,
        error,
        refresh,
    };
}