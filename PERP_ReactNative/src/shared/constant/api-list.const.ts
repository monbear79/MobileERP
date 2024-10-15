import {DEFAULT_CONFIG} from "@/shared/constant/value.const.ts";

const { BASE_URL, AUTHEN_BASE_URL,SERVICE_BASE_URL } = DEFAULT_CONFIG;

const PRE_FIX = {
    CONNECT: 'connect',
    PUBLIC: 'public',
    IDENTITY: 'identity',

    APIUTILS:'conf/api/utils/',
    APIADMIN:'conf/api/admin/'
}

export const API_LIST = {
    Home_GetBanner: `${BASE_URL}/${PRE_FIX.PUBLIC}/Home_GetBanner`,
    GetUserInfo: `${AUTHEN_BASE_URL}/${PRE_FIX.IDENTITY}/getuserinfo`,
    Login: `${AUTHEN_BASE_URL}/${PRE_FIX.CONNECT}/token`,

    GetToken: `${SERVICE_BASE_URL}/${PRE_FIX.APIUTILS}/GetToken`,
    RefreshToken: `${SERVICE_BASE_URL}/${PRE_FIX.APIUTILS}/RefreshToken`,
    GetCompany: `${SERVICE_BASE_URL}/${PRE_FIX.APIADMIN}/GetCompany`,
    GetModule: `${SERVICE_BASE_URL}/${PRE_FIX.APIADMIN}/GetModule`,
    GetFunctionsInModule: `${SERVICE_BASE_URL}/${PRE_FIX.APIADMIN}/GetFunctionsInModule`

}
