/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import { useState, useCallback, useEffect } from "react";
import {
  deactivateUser,
  deleteUser,
  getTeacherListInternships,
  getUserDetail,
  getUserList,
  hireExistingStaff,
  QuerTeacheryIntternshipParams,
  updateUser,
} from "@/actions/userAction";
import { IGetUserDetail, IUpdateUserForm, IGetUser, IPaginationParams } from "@/types/staffType";
import { IHireExistingStaff, ICreatedStaffUser } from "@/types/userType";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";
import { ITeacherInternshipItem } from "@/types/plannificationInternshipAreasTypes";

export type OperationResult<T = void> = {
  success: boolean;
  error?: string;
  data?: T;
};

export function useUserData() {
  const [userList, setUserList] = useState<IGetUser[]>([]);
  const [userDetail, setUserDetail] = useState<IGetUserDetail | null>(null);
  const [loadingUserData, setLoadingUserData] = useState(true);
  const [totalItems, setTotalItems] = useState(0);
  const [processing, setIsProcessing] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  
  // API: result.data.body.search.total et result.data.body.results
  const extractUsersTotal = (payload: unknown): number => {
    const p = payload as Partial<{
      body?: { search?: { total?: number }; results?: unknown[] };
    }>;

    const total = p?.body?.search?.total;
    if (typeof total === "number") return total;
    return Array.isArray(p?.body?.results) ? p.body!.results!.length : 0;
  };

  const fetchUserList = useCallback(
    async (
      params: IPaginationParams = {
        limit: 1000,
        offset: 0,
      }
    ): Promise<OperationResult<IGetUser[]>> => {
    setLoadingUserData(true);
    setFetchError(null);
    
    const result = await getUserList(params);
    if (result.code === "success") {
      const apiBody = (result.data as Partial<{ body?: { results?: unknown; search?: { total?: number } } }> | undefined)?.body;
      const results = apiBody?.results;
      const data = Array.isArray(results) ? (results as IGetUser[]) : [];
      setUserList(data);
      setLoadingUserData(false);
      setTotalItems(extractUsersTotal(result.data));
      return { success: true, data };
    } else {
      const errorMsg = result.error ?? "Erreur lors du chargement de la liste des utilisateurs";
      setFetchError(errorMsg);
      setLoadingUserData(false);
      return { success: false, error: errorMsg };
    }
  },
    []
  );
  
  const fetchUserDetail = useCallback(
    async (user_code: string): Promise<OperationResult<IGetUserDetail | null>> => {
      setLoadingUserData(true);
      setFetchError(null);
      setUserDetail(null);
      
      const result = await getUserDetail(user_code);
      
      if (result.code === "success") {
        const data = result.data.body ?? null;
        setUserDetail(data);
        setLoadingUserData(false);
        return { success: true, data };
      } else {
        const errorMsg = result.error ?? "Erreur lors du chargement des détails utilisateur";
        setFetchError(errorMsg);
        setLoadingUserData(false);
        return { success: false, error: errorMsg };
      }
    },
    []
  );
  
  const handleCreateUser = useCallback(
    async (payload: IHireExistingStaff): Promise<OperationResult<ICreatedStaffUser>> => {
      setIsProcessing(true);
      const result = await hireExistingStaff(payload);
      setIsProcessing(false);
    
      
      if (result.code === "success") {
        const createdUser = result.data?.body as ICreatedStaffUser;

        // Mise à jour locale de la liste sans rechargement ni skeleton visible
        setUserList(prev => [
          {
            user_code: createdUser.user_code,
            first_name: createdUser.first_name,
            last_name: createdUser.last_name,
            email: createdUser.email,
            created_at: Date.now(),
            updated_at: Date.now(),
            last_login_at: null,
            status_code: "ACTIVE",
            profiles: [],
          },
          ...prev,
        ]);

        return { success: true, data: createdUser };
      } else {
        return { 
          success: false, 
          error: result.error ?? "Erreur lors de la création de l'utilisateur" 
        };
      }
    },
    [fetchUserList]
  );
  
  const handleUpdateUser = useCallback(
    async (payload: IUpdateUserForm, user_code: string): Promise<OperationResult> => {
      
      setIsProcessing(true);
      
      const result = await updateUser(payload, user_code);
      
      setIsProcessing(false);
      
      if (result.code === "success") {
        setUserList(prev =>
          prev.map(user =>
            user.user_code === user_code
            ? { ...user, ...payload }
            : user
          )
        );
        
        if (userDetail?.user_code === user_code) {
          setLoadingUserData(true);
          await fetchUserDetail(user_code);
          setLoadingUserData(false);
        }
        
        return { success: true };
      } else {
        return { 
          success: false, 
          error: result.error ?? "Erreur lors de la mise à jour de l'utilisateur" 
        };
      }
    },
    [userDetail, fetchUserDetail]
  );
  
  const handleDeleteUser = useCallback(
    async (user_code: string): Promise<OperationResult> => {
      setIsProcessing(true);
      
      const result = await deleteUser(user_code);
      
      setIsProcessing(false);
      
      if (result.code === "success") {
        setUserList(prev => prev.filter(user => user.user_code !== user_code));
        
        if (userDetail?.user_code === user_code) {
          setUserDetail(null);
        }
        
        return { success: true };
      } else {
        return { 
          success: false, 
          error: result.error ?? "Erreur lors de la suppression de l'utilisateur" 
        };
      }
    },
    [userDetail]
  );
  
  const handleDeactivateUser = useCallback(
    async (user_code: string, action: "deactivate" | "activate"): Promise<OperationResult> => {
      setIsProcessing(true);
      
      const result = await deactivateUser(user_code, action);
      
      setIsProcessing(false);
      
      if (result.code === "success") {
        setUserList(prev =>
          prev.map(user =>
            user.user_code === user_code
            ? { ...user, is_active: false }
            : user
          )
        );
        
        if (userDetail?.user_code === user_code) {
          setUserDetail(prev => prev ? { ...prev, is_active: false } : null);
        }
        
        return { success: true, error: 'Utilisateur désactivé avec succès' };
      } else {
        return { 
          success: false, 
          error: result.error ?? "Erreur lors de la désactivation de l'utilisateur" 
        };
      }
    },
    [userDetail]
  );
  
  const clearFetchError = useCallback(() => {
    setFetchError(null);
  }, []);
  
  return {
    userList,
    totalItems,
    userDetail,
    loadingUserData,
    fetchError,
    clearFetchError,
    fetchUserList,
    fetchUserDetail,
    handleCreateUser,
    handleUpdateUser,
    handleDeleteUser,
    handleDeactivateUser,
    processing,
  };
}


//  get teacher internship details
export const useTeacherListInternships = (evaluatorUserCode: string | undefined) => {
  const [data, setData] = useState<ITeacherInternshipItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const { selectedAcademicYear } = useAcademicYearStore();

  const fetchInternships = useCallback(async () => {
    // We need both the year and the evaluator code to proceed
    if (!selectedAcademicYear || !evaluatorUserCode) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const queryParams: QuerTeacheryIntternshipParams = {
        year_code: selectedAcademicYear,
      };

      const result = await getTeacherListInternships(queryParams, evaluatorUserCode);

      if (result.code === "success") {
        const rawData = result.data;

        // Ensure we are handling the paginated or single item response correctly
        if (rawData && Array.isArray(rawData.items)) {
          setData(rawData.items);
        } else if (rawData && rawData.internship) {
          // If the API returns a single object instead of an array
          setData([rawData]);
        } else {
          setData([]);
        }
      } else {
        setError(result.error || "Erreur de récupération des stages.");
      }
    } catch (err) {
      console.error("Hook Error:", err);
      setError("Erreur technique lors de la récupération des données.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedAcademicYear, evaluatorUserCode]);

  useEffect(() => {
    fetchInternships();
  }, [fetchInternships]);

  return { 
    internships: data, 
    isLoading, 
    error, 
    refresh: fetchInternships 
  };
};