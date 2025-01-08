import { useCallback, useEffect, useRef, useState } from 'react';
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { zustandMMKVStorage } from "@/shared/utils/storage.ts";
import { API_METHOD_ENUM } from '../enum/api-method.enum';
import { ApiHookResult } from '../models/M-ResultAPI.model';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { ENUM_SCREEN_NAME } from '../enum/screen-name.enum';
import { useToast } from '../contexts/toast.context';
import { ENumToastType } from '../enum/toast-type.enum';
import { useApiList } from '../constant/api-list.const';
import axiosInstance from './axiosInstance';

type RequestPayload = {
    url: string,
    method: 'get' | 'post' | 'delete' | 'put',
    params?: any,
    headers?: Record<string, string> | null;
    formData?: FormData;
}



export const useApiHook = <T>({ url, method, params: defaultParams = null, headers = null, formData }: RequestPayload):ApiHookResult<T> => {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadingTimeoutRef = useRef<NodeJS.Timeout>();
    
    const ime = zustandMMKVStorage.getItem("IMEI");
    const printerCode = zustandMMKVStorage.getItem("PrinterCode");
    const company = zustandMMKVStorage.getItem("Company")
    const navigation = useNavigation();
    const {showToast} = useToast();
    const apiList = useApiList();

   //todo - service old

   const activeCallRef = useRef(false);
    
   const setLoadingWithDelay = useCallback((isLoading: boolean) => {
       if (loadingTimeoutRef.current) {
           clearTimeout(loadingTimeoutRef.current);
       }
       
       if (isLoading) {
           // Chỉ show loading nếu request mất hơn 100ms
           loadingTimeoutRef.current = setTimeout(() => {
               if (activeCallRef.current) { // Kiểm tra nếu call vẫn đang active
                   setLoading(true);
               }
           }, 100);
       } else {
           // Smooth transition khi ẩn loading
           loadingTimeoutRef.current = setTimeout(() => {
               setLoading(false);
           }, 300);
       }
   }, []);

    //log out nếu refresh không thành công
    const onLogOut = useCallback(() => {
        zustandMMKVStorage.removeItem('stateLogin');
        zustandMMKVStorage.removeItem('token');
        zustandMMKVStorage.removeItem('refreshToken');
        navigation.dispatch(
            CommonActions.reset({
                index: 0,
                routes: [{ name: ENUM_SCREEN_NAME.LOGIN_SCREEN }],
            })
        );
    }, [navigation]);

    const handleAxiosStatus = useCallback((error: any): string => {
        if (axios.isAxiosError(error)) {
            // console.log('handle: ', error)
            const statusCode = error.response?.status;
            const errorCode = error.code
            const defaultMessage = error.response?.data?.message || error.response?.data?.Message;

            //lỗi error code
            if (errorCode === 'ERR_NETWORK') {
                return 'Network Error: Unable to reach the server';
            }else if(error.code === 'ECONNABORTED'){ // lỗi timeout
                return 'Request timed out'
            }

            const messages: Record<number, string> = {
                400: `Yêu cầu không hợp lệ. Vui lòng kiểm tra lại thông tin. ${defaultMessage || ''}`,
                401: `Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại. ${defaultMessage || ''}`,
                403: `Bạn không có quyền thực hiện thao tác này. ${defaultMessage || ''}`,
                404: `Không tìm thấy dữ liệu yêu cầu. ${defaultMessage || ''}`,
                500: `Lỗi hệ thống. Vui lòng thử lại sau. ${defaultMessage || ''}`,
                502: `Máy chủ đang bảo trì. Vui lòng thử lại sau. ${defaultMessage || ''}`,
                503: `Dịch vụ tạm thời không khả dụng. ${defaultMessage || ''}`,
            };

            return messages[statusCode] || defaultMessage || 'Đã có lỗi xảy ra. Vui lòng thử lại.';
        }
        return 'Đã có lỗi xảy ra. Vui lòng thử lại.';
    }, []);

  

    // Config Headers
    const createAxiosConfig = useCallback((token?: string): AxiosRequestConfig => {
        const headerConfig = {
            ...headers,
            // 'Connection': 'keep-alive',
            // 'Cache-Control': 'max-age=3600',
            'Content-Type': formData ? 'multipart/form-data' : 'application/json',
            'Authorization': token ? `Bearer ${token}` : '',
            'Company': company ? JSON.parse(company.toString()) : 1,
            'IME': ime ? JSON.parse(ime.toString()) : '',
            'PrinterCode': printerCode ? JSON.parse(printerCode.toString()) : '',
        };

        // console.log('Headers:', JSON.stringify(headerConfig, null, 2));

        return { headers: headerConfig,timeout:10000};
    }, [headers, formData, company, ime, printerCode]);

    // Refresh Token
    const refreshToken = useCallback(async (): Promise<string | null> => {
        try {
            const currentRefreshToken = zustandMMKVStorage.getItem('refreshToken');
            const response = await axiosInstance[API_METHOD_ENUM.POST](apiList.RefreshToken,{
                param: currentRefreshToken?.toString(),
            });

            const newToken = response?.data.access_token;
            const newRefreshToken = response?.data.refresh_token;

            if (newToken) {
                zustandMMKVStorage.setItem('refreshToken', newRefreshToken);
                zustandMMKVStorage.setItem('token', newToken);
                return newToken;
            }
            showToast('Failed to retrieve new access token', ENumToastType.ERROR);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                showToast(error.response?.data?.message || error.response?.data?.Message || 'Token refresh failed', ENumToastType.ERROR);
            }
            showToast('An unexpected error occurred while refreshing token', ENumToastType.ERROR);
        }
        return null;
    }, [showToast]);

    //makeRequest 
    const makeRequest = useCallback(async (config: AxiosRequestConfig, currentParams?: any): Promise<AxiosResponse<T>> => {
        const finalParams = currentParams ?? defaultParams;

        if (formData) {
            return axiosInstance[method](url, formData, config);
        }
        if (method === 'get' || method === 'delete') {
            return axiosInstance[method](url, { ...config, params: finalParams });
        }
        return axiosInstance[method](url, finalParams, config);
    }, [method, url, formData, defaultParams]);


    // fetchData
    const fetchData = useCallback(async (customParams?: any): Promise<T> => {
        activeCallRef.current = true;
        setLoadingWithDelay(true);
        setError(null);
        try {
            console.log('api: ',url)
            console.log('fetchData called with params:', customParams ?? defaultParams);
            const token = zustandMMKVStorage.getItem('token');
            const config = token ? createAxiosConfig(token.toString()) : createAxiosConfig();

            try {
                const response = await makeRequest(config, customParams);
                setData(response.data);
                return response.data;
            } catch (error) {
                if (axios.isAxiosError(error) && error.response?.status === 401) {
                    const newToken = await refreshToken();
                    if (!newToken) {
                        onLogOut();
                        showToast('Token refresh failed', ENumToastType.ERROR);
                        return;
                    }

                    const newConfig = createAxiosConfig(newToken);
                    const retryResponse = await makeRequest(newConfig, customParams);
                    setData(retryResponse.data);
                    return retryResponse.data;
                }
                setError(handleAxiosStatus(error));
                throw error;
            }
        } catch (error) {
            setError(handleAxiosStatus(error));
        } finally {
            activeCallRef.current = false;
            setLoadingWithDelay(false);
        }
    }, [createAxiosConfig, makeRequest, refreshToken, handleAxiosStatus, onLogOut]);

    // Cleanup effect
    useEffect(() => {
        return () => {
            if (loadingTimeoutRef.current) {
                clearTimeout(loadingTimeoutRef.current);
            }
            activeCallRef.current = false;
        };
    }, []);

    return { fetchData, data, loading, error };


};

export default useApiHook;

