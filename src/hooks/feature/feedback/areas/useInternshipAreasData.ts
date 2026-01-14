"use client";

import { useState, useEffect, useCallback } from "react";
import { getInternshipAreasList } from "@/actions/internshipAreasAction";
import { IGetInternshipAreas } from "@/types/internshipAreaType";
import { showToast } from "@/components/ui/showToast";

// Define the UI-specific type that includes the split service
export interface IInternshipAreaUI extends IGetInternshipAreas {
  service: string;
  displayTerrain: string; // The name without the service
}

export function useInternshipAreaData() {
  const [internshipAreas, setInternshipAreas] = useState<IInternshipAreaUI[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Helper function to split the name string
   */
  const transformData = useCallback((data: IGetInternshipAreas[]): IInternshipAreaUI[] => {
    return data.map((item) => {
      // Split by " - " to separate Terrain and Service
      const parts = item.name.split(" - ");
      
      return {
        ...item,
        // If split works, parts[0] is Terrain, parts[1] is Service. 
        // Otherwise, fallback to the original name.
        displayTerrain: parts[0] || item.name,
        service: parts[1] || "Service non spécifié",
      };
    });
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getInternshipAreasList();
      
      if (result.code === "success" && result.data?.body) {
        // Transform the raw API data into our split UI format
        const transformed = transformData(result.data.body);
        setInternshipAreas(transformed);
      } else {
        const errorMessage = result.error || "Erreur lors de la récupération des terrains";
        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: errorMessage,
          position: 'top-center',
        });
        setError(errorMessage);
      }
    } catch (err) {
      console.error("Hook Error:", err);
      setError("Une erreur inattendue est survenue");
    } finally {
      setLoading(false);
    }
  }, [transformData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refresh = useCallback(async () => {
    await fetchData();
  }, [fetchData]);

  return {
    internshipAreas,
    setInternshipAreas,
    loading,
    error,
    refresh
  };
}