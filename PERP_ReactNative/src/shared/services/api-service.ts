import useApiHook from './axios-service';
import { useApiList } from '../constant/api-list.const';
import TokenModel from '@/screens/Login/shared/models/M-Token.model';
import MCompanyModel from '../models/MCompanyModel';
import MReponseModel from '../models/M-Reponse.model';
import MFunctionModuleModel, { MFunctionAPIModel } from '@/screens/Dashborad/shared/models/M-FunctionModule.model';
import { API_METHOD_ENUM } from '../enum/api-method.enum';
import { ApiHookResult } from '../models/M-ResultAPI.model';

export const useApiService = () => {
  const apiList = useApiList();

  /**
   * Authentication APIs
   */
  const authApi = {

    Login: () => {
      // {[email]: password}
    return useApiHook<any>({
      url: "https://fakestoreapi.com/auth/login",
      method: API_METHOD_ENUM.POST,
      params: {
        "username": "johnd",
        "password": "m38rmF$"
      }
    });
  },
    
    GetToken: (param:any) => {
        // {[email]: password}
      return useApiHook<TokenModel>({
        url: apiList.GetToken,
        method: API_METHOD_ENUM.POST,
        params: param
      });
    },

    RefreshToken: (refeshToken:string) => {
      return useApiHook<TokenModel>({
        url: apiList.RefreshToken,
        method: API_METHOD_ENUM.POST,
        params: refeshToken
      });
    }
  };

  /**
   * Admin APIs
   */
  const adminApi = {
    GetCompany: () => {
      return useApiHook<MCompanyModel[]>({
        url: apiList.GetCompany,
        method: API_METHOD_ENUM.POST,
      });
    },

    GetModule: () => {
      return useApiHook<MFunctionModuleModel[]>({
        url: apiList.GetModule,
        method: API_METHOD_ENUM.POST,
      });
    },

    GetFunctionsInModule: (module: number) => {
      return useApiHook<MFunctionModuleModel[]>({
        url: apiList.GetFunctionsInModule,
        method: API_METHOD_ENUM.POST,
        params: module
      });
    }
  };

    /**
     * Function APIs
    */
   // Helper function để tạo dynamic API

   interface DynamicApis {
    [key: string]: (params?: any) => ApiHookResult<any>;
  }
  
  const createDynamicApi = (apiList: MFunctionAPIModel[]): DynamicApis => {
    const dynamicApis: DynamicApis = {};
  
    apiList?.forEach((api) => {
      dynamicApis[api.Variable] = (params?: any) => {
        return useApiHook({
          url: api.API,
          method: API_METHOD_ENUM.POST,
          params
        });
      };
    });
  
    return dynamicApis;
  };

  const functionApi = (listAPI: MFunctionAPIModel[]) => {
    return createDynamicApi(listAPI);
  };

  return {
    auth: authApi,
    admin: adminApi,
    function: functionApi
  };
};