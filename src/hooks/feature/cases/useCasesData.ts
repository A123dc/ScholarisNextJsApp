import { getDetailCase, getListCases, getListCasesType } from "@/actions/casesAction";
import { ICaseResponseBody, ICaseType, IDetailCase} from "@/types/caseType";
import { useCallback, useEffect, useState } from "react";

// List Cases_Type
export const useListCasesTypeData = () => {
    const [data, setData] = useState<ICaseType | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchListCasesTypeData = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const result = await getListCasesType();
            console.log("caseType code", result);
            if (result.code === 'success') {
                const studentBody = (result.data).body;
                setData(studentBody);
            } else {
                setError(result.error || "Impossible de récupérer les données des Type de Message");
            }
        } catch (err) {
            setError('Une erreur inattendue est survenue lors du chargement es Type de Message');
            console.error("Hook useGlobalAudit Error:", err);
        } finally {
            setLoading(false);
        }
    }, []);
    useEffect(() => {
        fetchListCasesTypeData();
    }, [fetchListCasesTypeData]);

    return {
        data,
        loading,
        error,
        refresh: fetchListCasesTypeData,
    };
};


// List Cases
export const useListCasesData = (academic_year_code: string | null) => {
    const [dataCases, setData] = useState<ICaseResponseBody | null>(null);
    const [loadingCases, setLoading] = useState<boolean>(true);
    const [errorCases, setError] = useState<string | null>(null);

    const fetchListCasesData = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const result = await getListCases(academic_year_code ?? "");
            console.log("case code ", result);
            if (result.code === 'success') {
                // const studentBody = (result.data).body;
                const studentBody = result.data?.body || [];
                setData(studentBody);
            } else {
                setError(result.error || "Impossible de récupérer les données des Messages");
            }
        } catch (err) {
            setError('Une erreur inattendue est survenue lors du chargement des Messages');
            console.error("Hook useGlobalAudit Error:", err);
        } finally {
            setLoading(false);
        }
    }, [academic_year_code]);
    useEffect(() => {
        fetchListCasesData();
    }, [fetchListCasesData]);

    return {
        dataCases,
        loadingCases,
        errorCases,
        refreshCases: fetchListCasesData,
    };
};

// Detail Cases
export const useDetailCaseData = (case_code: string) => {
    const [dataCases, setData] = useState<IDetailCase | null>(null);
    const [loadingCases, setLoading] = useState<boolean>(true);
    const [errorCases, setError] = useState<string | null>(null);

    const fetchDetailCaseData = useCallback(async () => {
        // If there's no code, don't attempt to fetch
        if (!case_code) return;

        setLoading(true);
        setError(null);

        try {
            const result = await getDetailCase(case_code);
            console.log("case code", result);
            if (result.code === 'success') {
                const studentBody = (result.data).body;
                setData(studentBody);
            } else {
                setError(result.error || "Impossible de récupérer les données du detail");
            }
        } catch (err) {
            setError('Une erreur inattendue est survenue lors du chargement du detail');
            console.error("Hook useGlobalAudit Error:", err);
        } finally {
            setLoading(false);
        }
    }, [case_code]);
    useEffect(() => {
        fetchDetailCaseData();
    }, [fetchDetailCaseData]);

    return {
        dataCases,
        loadingCases,
        errorCases,
        refreshCases: fetchDetailCaseData,
    };
};