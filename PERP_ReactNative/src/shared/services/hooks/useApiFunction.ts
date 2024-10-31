import MFunctionModuleModel from "@/screens/Dashborad/shared/models/M-FunctionModule.model";
import { useMemo } from "react";
import { useApiService } from "../api-service";

const useApiFunction = (cache: any) => {
    const apiService = useApiService();

    return useMemo(() => {
        if (!cache) return null;

        try {
            const parsedCache = JSON.parse(cache) as MFunctionModuleModel;
            if (!parsedCache.ListAPI) return null;
            
            return apiService.function(parsedCache.ListAPI);
        } catch (error) {
            console.error("Error initializing API functions:", error);
            return null;
        }
    }, [cache, apiService]);
};

export default useApiFunction;