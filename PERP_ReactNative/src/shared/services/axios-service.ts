import { useCallback, useEffect, useState } from 'react';
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { zustandMMKVStorage } from "@/shared/utils/storage.ts";
import { API_METHOD_ENUM } from '../enum/api-method.enum';
import { ApiHookResult } from '../models/M-ResultAPI.model';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { ENUM_SCREEN_NAME } from '../enum/screen-name.enum';


type RequestPayload = {
    url: string,
    method: 'get' | 'post' | 'delete' | 'put',
    params?: any,
    headers?: Record<string, string> | null;
    formData?: FormData;
}

export const useApiHook = <T>({ url, method, params = null, headers = null, formData }: RequestPayload):ApiHookResult<T> => {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const ime = zustandMMKVStorage.getItem("IMEI");
    const printerCode = zustandMMKVStorage.getItem("PrinterCode");
    const company = zustandMMKVStorage.getItem("Company")
    const navigation = useNavigation();
    // useEffect(() => {
    //     // Refresh Token
    //     const refreshToken = async () => {
    //         try {
    //             const response = await axios[API_METHOD_ENUM.POST]('URL Refresh Token', {
    //                 param: zustandMMKVStorage.getItem('refreshToken')
    //             })

    //             const newToken = response?.data.token;
    //             if (newToken) {
    //                 zustandMMKVStorage.setItem('token', newToken);
    //                 return newToken;
    //             } else {
    //                 throw new Error('Failed to retrieve new access token')
    //             }
    //         } catch (error) {
    //             if (axios.isAxiosError(error)) {
    //                 setError(error.response?.data?.message || 'An error occurred while refreshing token');
    //             } else {
    //                 setError('An unexpected error occurred while refreshing token');
    //             }

    //             throw error
    //         }
    //     }

    //     // Config Headers
    //     const createAxiosConfig = (token?: string): AxiosRequestConfig => ({
    //         headers: {
    //             ...headers,
    //             'Content-Type': formData ? 'multipart/form-data' : 'application/json',
    //             'Authorization': token ? `Bearer ${token}` : '',
    //         },
    //     })


    //     // Handle When Err
    //     const handleErr = async (err: unknown) => {
    //         if (axios.isAxiosError(err)) {
    //             if (err.response?.status === 401) {
    //                 try {
    //                     const newToken = await refreshToken();
    //                     const config = token ? createAxiosConfig(newToken.toString()) : createAxiosConfig()
    //                     await fetchData(config);
    //                 } catch (error) {
    //                     setError('Token refresh failed. Please log in again.');
    //                 }
    //             }
    //             else {
    //                 setError(err.response?.data?.message || 'An error occurred');
    //             }
    //         } else {
    //             setError('An unexpected error occurred');
    //         }
    //     }


    //     // Fetch Data 
    //     const fetchData = async (config: AxiosRequestConfig = {}) => {
    //         try {
    //             setLoading(true);
    //             let response: AxiosResponse<T>;
    //             if (formData) {
    //                 response = await axios[method.toLowerCase()](url, formData, config);
    //             } else if (method.toLowerCase() === 'get' || method.toLowerCase() === 'delete') {
    //                 response = await axios[method.toLowerCase()](url, { ...config, params });
    //             } else {
    //                 response = await axios[method.toLowerCase()](url, params, config);
    //             }

    //             setData(response.data);
    //             setError(null);
    //         } catch (error) {
    //             handleErr(error)
    //         } finally {
    //             setLoading(false);
    //         }
    //     };

    //     const token = zustandMMKVStorage.getItem('token');
    //     const config = token ? createAxiosConfig(token.toString()) : createAxiosConfig()
    //     fetchData(config)



    // }, [url, method, params, headers, formData]);

    // return { data, loading, error };


    //log out nếu refresh không thành công
    const onLogOut = () => {
		//todo
		zustandMMKVStorage.removeItem('stateLogin')
		zustandMMKVStorage.removeItem('token');
        zustandMMKVStorage.removeItem('refreshToken');
		navigation.dispatch(
			CommonActions.reset({
			  index: 0,
			  routes: [{ name: ENUM_SCREEN_NAME.LOGIN_SCREEN }],
			})
		  );
      }

    const handleAxiosStatus = (error: any) => {
        if (axios.isAxiosError(error)) {
            const statusCode = error.response?.status;
            const defaultMessage = error.response?.data?.message || 
                                 error.response?.data?.Message;
    
            switch (statusCode) {
                case 400:
                    return `Yêu cầu không hợp lệ. Vui lòng kiểm tra lại thông tin. ${defaultMessage ? defaultMessage : ''}`;
                case 401:
                    return `Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại. ${defaultMessage ? defaultMessage : ''}`;
                case 403:
                    return `Bạn không có quyền thực hiện thao tác này. ${defaultMessage ? defaultMessage : ''}`;
                case 404:
                    return `Không tìm thấy dữ liệu yêu cầu. ${defaultMessage ? defaultMessage : ''}`;
                case 500:
                    return `Lỗi hệ thống. Vui lòng thử lại sau. ${defaultMessage ? defaultMessage : ''}`;
                case 502:
                    return `Máy chủ đang bảo trì. Vui lòng thử lại sau. ${defaultMessage ? defaultMessage : ''}`;
                case 503:
                    return `Dịch vụ tạm thời không khả dụng. ${defaultMessage ? defaultMessage : ''}`;
                default:
                    return defaultMessage;
            }
        }
        return 'Đã có lỗi xảy ra. Vui lòng thử lại.';
    };

    // Config Headers
    const createAxiosConfig = (token?: string): AxiosRequestConfig => ({
        headers: {
            ...headers,
            'Content-Type': formData ? 'multipart/form-data' : 'application/json',
            'Authorization': token ? `Bearer ${token}` : '',
            'Company': company ? JSON.parse(company.toString()) : 1,
            'IME': ime ? JSON.parse(ime.toString()) : '',
            'PrinterCode': printerCode ? JSON.parse(printerCode.toString()) : '', 
        },
    });

    // Refresh Token
    const refreshToken = async () => {
        try {
            const refreshToken = zustandMMKVStorage.getItem('refreshToken')
            const response = await axios[API_METHOD_ENUM.POST]('URL Refresh Token', {
                param: refreshToken.toString()
            });

            const newToken = response?.data.access_token;
            const newRefreshToken = response?.data.refresh_token;
            if (newToken) {
                zustandMMKVStorage.setItem('refreshToken',newRefreshToken); 
                zustandMMKVStorage.setItem('token', newToken);
                return newToken;
            }
            throw new Error('Failed to retrieve new access token');
        } catch (error) {
            if (axios.isAxiosError(error)) {
                throw new Error(error.response?.data?.message || 'Token refresh failed');
            }
            throw new Error('An unexpected error occurred while refreshing token');
            
        }
    };


    // fetchData
    const fetchData = async (): Promise<T> => {
        try {
            console.log('fetchData called with params:', params); // Thêm log
            console.log("api: ", url);
            console.log("printer "+printerCode);

            setLoading(true);
            setError(null);

            const token = zustandMMKVStorage.getItem('token');
            const config = token ? createAxiosConfig(token.toString()) : createAxiosConfig();

            const makeRequest = async (config: AxiosRequestConfig) => {
                if (formData) {
                    return axios[method](url, formData, config);
                }
                if (method === 'get' || method === 'delete') {
                    return axios[method](url, { ...config, params });
                }
                return axios[method](url, params, config);
            };

            try {
                const response = await makeRequest(config);
                setData(response.data);
                return response.data;
            } catch (error) {
                // Xử lý refresh token nếu là lỗi 401
                if (axios.isAxiosError(error) && error.response?.status === 401) {
                    try {
                        const newToken = await refreshToken();
                        if (!newToken){
                            onLogOut();
                        }
                        const newConfig = createAxiosConfig(newToken);
                        const retryResponse = await makeRequest(newConfig);

                        setData(retryResponse.data);
                        return retryResponse.data;
                        
                    } catch (refreshError) {
                        onLogOut();
                        throw refreshError;
                    }
                }
                setError(error)
                throw error;
            }
        } catch (error) {
            let errorMessage = 'An unexpected error occurred';
            if (axios.isAxiosError(error)) {
                errorMessage = handleAxiosStatus(error)
            }
            setError(errorMessage);
            // throw new Error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return { fetchData, data, loading, error };
};

export default useApiHook;
