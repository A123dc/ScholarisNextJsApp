"use client";

import { useState, useCallback, useEffect } from "react";
import { getInternshipAreasList } from "@/actions/internshipAreasAction";
import { IGetInternshipAreas } from "@/types/internshipAreaType";
import { showToast } from "@/components/ui/showToast";

export function useInternshipAreasData() {
  const [sites, setSites] = useState<IGetInternshipAreas[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Transforms raw API data into our enriched frontend interface.
   * Eliminates the 'split' error by using direct property access.
   */
  const transformData = useCallback((data: any[]): IGetInternshipAreas[] => {
    return data.map((item) => {
      return {
        ...item,
        
        // Safety Fallbacks: Ensure strings exist to prevent UI crashes
        hospital_name: item.hospital_name || "Établissement inconnu",
        service_name: item.service_name || "Service Général",
        
        // Backward compatibility for components using 'displayTerrain'
        displayTerrain: item.hospital_name, 
      };
    });
  }, []);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getInternshipAreasList();

      if (result.code === "success" && result.data?.body) {
        const transformed = transformData(result.data.body);
        setSites(transformed);
      } else {
        const errorMessage = result.error || "Impossible de charger les terrains de stage";
        setError(errorMessage);
        
        showToast({
          variant: "error-solid",
          message: "Erreur de chargement",
          description: errorMessage,
          position: "top-center",
        });
      }
    } catch (err: any) {
      const msg = err.message || "Une erreur inattendue est survenue";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [transformData]);

  // Initial fetch on mount
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /**
   * Helper to manually refresh the list after a create/update/delete action
   */
  const refresh = useCallback(() => {
    return fetchData();
  }, [fetchData]);

  return {
    sites,
    setSites,
    isLoading,
    error,
    refresh,
  };
}