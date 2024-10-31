import { useConfigStore } from "../services/store/config-server.store";

const PRE_FIX = {
    APIUTILS: 'conf/api/utils',
    APIADMIN: 'conf/api/admin'
};

export const useApiList = () => {
    const { AUTHEN_BASE_URL, SERVICE_BASE_URL } = useConfigStore();
    
    return {
        GetToken: `${SERVICE_BASE_URL}${PRE_FIX.APIUTILS}/GetToken`,
        RefreshToken: `${SERVICE_BASE_URL}${PRE_FIX.APIUTILS}/RefreshToken`,
        GetCompany: `${SERVICE_BASE_URL}${PRE_FIX.APIADMIN}/GetCompany`,
        GetModule: `${SERVICE_BASE_URL}${PRE_FIX.APIADMIN}/GetModule`,
        GetFunctionsInModule: `${SERVICE_BASE_URL}${PRE_FIX.APIADMIN}/GetFunctionsInModule`
    };
};
