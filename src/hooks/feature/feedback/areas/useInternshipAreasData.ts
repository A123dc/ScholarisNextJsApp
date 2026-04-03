/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useCallback, useEffect } from "react";
import { getInternshipAreasList } from "@/actions/internshipAction";
import { IGetInternshipAreas } from "@/types/internshipAreaType";
import { showToast } from "@/components/ui/showToast";
import { getInternshipAreaDetails } from "@/actions/internshipAction";
import { IInternshipAreaDetailBody } from "@/types/internshipAreaType";

export function useInternshipAreaDetails(locationCode: string) {
  const [data, setData] = useState<IInternshipAreaDetailBody | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetails = useCallback(async () => {
    if (!locationCode) return;
    
    setIsLoading(true);
    try {
      const result = await getInternshipAreaDetails(locationCode);
      console.log('-->fetchDetails.result', result)
      if (result.code === "success") {
        // We set the body directly to state for easier access
        setData(result.data.body); 
      } else {
        setError(result.error || "Erreur");
      }
    } catch (err) {
      setError("Erreur serveur");
    } finally {
      setIsLoading(false);
    }
  }, [locationCode]);

  useEffect(() => { fetchDetails(); }, [fetchDetails]);

  return { data, isLoading, error, refresh: fetchDetails };
}

export function useInternshipAreasData() {
  const [sites, setSites] = useState<IGetInternshipAreas[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Simply maps the raw data to ensure it conforms to our IGetInternshipAreas interface.
   * Since the API and Interface now match, we just return the item.
   */
  const transformData = useCallback((data: any[]): IGetInternshipAreas[] => {
    return data.map((item) => ({
      location: item.location,
      primary_person: item.primary_person,
    }));
  }, []);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getInternshipAreasList();

      if (result.code === "success" && result.data?.body) {
        // We pass the body array directly to our transform function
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

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refresh = useCallback(() => {
    return fetchData();
  }, [fetchData]);

  const refreshSilent = useCallback(async () => {
    setError(null);
    try {
      const result = await getInternshipAreasList();
      if (result.code === "success" && result.data?.body) {
        const transformed = transformData(result.data.body);
        setSites(transformed);
      }
    } catch (err) {
      // Silent error - don't show to user
      console.error("Silent refresh error:", err);
    }
  }, [transformData]);

  return {
    sites,
    setSites,
    isLoading,
    error,
    refresh,
    refreshSilent,
  };
}

