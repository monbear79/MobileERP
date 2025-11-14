import { useCallback, useEffect, useRef, useState } from "react";
import axios, { AxiosRequestConfig, AxiosResponse } from "axios";
import { zustandMMKVStorage } from "@/shared/utils/storage.ts";
import { API_METHOD_ENUM } from "../enum/api-method.enum";
import { ApiHookResult } from "../models/M-ResultAPI.model";
import { CommonActions, useNavigation } from "@react-navigation/native";
import { ENUM_SCREEN_NAME } from "../enum/screen-name.enum";
import { useToast } from "../contexts/toast.context";
import { ENumToastType } from "../enum/toast-type.enum";
import { useApiList } from "../constant/api-list.const";
import axiosInstance from "./axiosInstance";

type RequestPayload = {
  url: string;
  method: "get" | "post" | "delete" | "put";
  params?: any;
  headers?: Record<string, string> | null;
  formData?: FormData;
};

export const useApiHook = <T>({
  url,
  method,
  params: defaultParams = null,
  headers = null,
  formData,
}: RequestPayload): ApiHookResult<T> => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadingTimeoutRef = useRef<NodeJS.Timeout>();

  const ime = zustandMMKVStorage.getItem("IMEI");
  const printerCode = zustandMMKVStorage.getItem("PrinterCode");
  const company = zustandMMKVStorage.getItem("Company");
  const navigation = useNavigation();
  const { showToast } = useToast();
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
        if (activeCallRef.current) {
          // Kiểm tra nếu call vẫn đang active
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
    zustandMMKVStorage.removeItem("stateLogin");
    zustandMMKVStorage.removeItem("token");
    zustandMMKVStorage.removeItem("refreshToken");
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
      const errorCode = error.code;
      const defaultMessage =
        error.response?.data?.message || error.response?.data?.Message;

      //lỗi error code
      if (errorCode === "ERR_NETWORK") {
        return "Network Error: Unable to reach the server";
      } else if (error.code === "ECONNABORTED") {
        // lỗi timeout
        return "Request timed out";
      }

      const messages: Record<number, string> = {
        400: `Yêu cầu không hợp lệ. Vui lòng kiểm tra lại thông tin. ${
          defaultMessage || ""
        }`,
        401: `Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại. ${
          defaultMessage || ""
        }`,
        403: `Bạn không có quyền thực hiện thao tác này. ${
          defaultMessage || ""
        }`,
        404: `Không tìm thấy dữ liệu yêu cầu. ${defaultMessage || ""}`,
        500: `Lỗi hệ thống. Vui lòng thử lại sau. ${defaultMessage || ""}`,
        502: `Máy chủ đang bảo trì. Vui lòng thử lại sau. ${
          defaultMessage || ""
        }`,
        503: `Dịch vụ tạm thời không khả dụng. ${defaultMessage || ""}`,
      };

      return (
        messages[statusCode] ||
        defaultMessage ||
        "Đã có lỗi xảy ra. Vui lòng thử lại."
      );
    }
    return "Đã có lỗi xảy ra. Vui lòng thử lại.";
  }, []);

  // Config Headers
  const createAxiosConfig = useCallback(
    (token?: string): AxiosRequestConfig => {
      const headerConfig = {
        ...headers,
        // 'Connection': 'keep-alive',
        // 'Cache-Control': 'max-age=3600',
        "Content-Type": formData ? "multipart/form-data" : "application/json",
        Authorization: token ? `Bearer ${token}` : "",
        Company: company ? JSON.parse(company.toString()) : 1,
        IME: ime ? JSON.parse(ime.toString()) : "",
        PrinterCode: printerCode ? JSON.parse(printerCode.toString()) : "",
      };

      console.log("Headers:", JSON.stringify(headerConfig, null, 2));

      return { headers: headerConfig, timeout: 10000 };
    },
    [headers, formData, company, ime, printerCode]
  );

  // Refresh Token
  // const refreshToken = useCallback(async (): Promise<string | null> => {
  //   try {
  //     const currentRefreshToken = zustandMMKVStorage.getItem("refreshToken");
  //     const response = await axiosInstance[API_METHOD_ENUM.POST](
  //       apiList.RefreshToken,
  //       {
  //         param: currentRefreshToken?.toString(),
  //       }
  //     );

  //     const newToken = response?.data.access_token;
  //     const newRefreshToken = response?.data.refresh_token;

  //     if (newToken) {
  //       zustandMMKVStorage.setItem("refreshToken", newRefreshToken);
  //       zustandMMKVStorage.setItem("token", newToken);
  //       return newToken;
  //     }
  //     showToast("Failed to retrieve new access token", ENumToastType.ERROR);
  //   } catch (error) {
  //     if (axios.isAxiosError(error)) {
  //       showToast(
  //         error.response?.data?.message ||
  //           error.response?.data?.Message ||
  //           "Token refresh failed",
  //         ENumToastType.ERROR
  //       );
  //     }
  //     showToast(
  //       "An unexpected error occurred while refreshing token",
  //       ENumToastType.ERROR
  //     );
  //   }
  //   return null;
  // }, [showToast]);


// dedupe các lần refresh
const refreshPromiseRef: { current: Promise<string | null> | null } = { current: null };

const refreshToken = useCallback(async (): Promise<string | null> => {
  // nếu có Promise đang chạy, trả lại promise đó (dedupe)
  if (refreshPromiseRef.current) return refreshPromiseRef.current;

  const promise = (async () => {
    try {
      // đọc refresh token (hỗ trợ cả sync/async getItem)
      let rtRaw: any;
      try {
        const getFn = (zustandMMKVStorage as any).getItem;
        if (typeof getFn === "function") {
          // getItem có thể sync hoặc trả Promise
          rtRaw = getFn("refreshToken");
          if (rtRaw instanceof Promise) rtRaw = await rtRaw;
        } else {
          rtRaw = (zustandMMKVStorage as any)["refreshToken"];
        }
      } catch (e) {
        rtRaw = null;
      }

      const currentRefreshToken = rtRaw ? String(rtRaw) : "";
      console.log("=== REFRESH TOKEN START ===", currentRefreshToken ? `${currentRefreshToken.slice(0,8)}...` : "<empty>");
      if (!currentRefreshToken) {
        console.warn("[refreshToken] no refresh token found in storage");
        return null;
      }

      // body phải là JSON-quoted string: "thetoken..."
      const body = JSON.stringify(currentRefreshToken);

      // Gọi axios.post trực tiếp (tránh interceptor có thể thay đổi Content-Type)
      const res = await axios.post(apiList.RefreshToken, body, {
        headers: { "Content-Type": "application/json", "X-Request-ID": `rt-${Date.now()}` },
        timeout: 10000,
      });

      const newToken = res?.data?.access_token ?? res?.data?.accessToken;
      const newRefresh = res?.data?.refresh_token ?? res?.data?.refreshToken;

      if (!newToken) {
        console.warn("[refreshToken] no access_token returned", res?.data);
        return null;
      }

      // lưu token mới (hỗ trợ sync/async setItem)
      try {
        const setFn = (zustandMMKVStorage as any).setItem;
        if (typeof setFn === "function") {
          const p1 = setFn("token", newToken);
          if (p1 instanceof Promise) await p1;
          if (newRefresh) {
            const p2 = setFn("refreshToken", newRefresh);
            if (p2 instanceof Promise) await p2;
          }
        } else {
          (zustandMMKVStorage as any).token = newToken;
          if (newRefresh) (zustandMMKVStorage as any).refreshToken = newRefresh;
        }
      } catch (e) {
        console.warn("[refreshToken] failed to persist tokens", e);
      }

      console.log("[refreshToken] SUCCESS - saved new token");
      return newToken;
    } catch (err: any) {
      console.error("[refreshToken] error", err?.response ?? err?.message ?? err);
      // (tùy bạn) showToast ở đây nếu muốn thông báo cho user
      return null;
    } finally {
      // không xóa refreshPromiseRef.current ở đây vì .finally() của outer promise sẽ
      // được xử lý bên dưới (see promise.finally)
    }
  })();

  // lưu để dedupe; khi promise kết thúc, reset về null
  refreshPromiseRef.current = promise;
  promise.finally(() => {
    refreshPromiseRef.current = null;
  });

  return promise;
}, [apiList.RefreshToken]);



  //makeRequest
  const makeRequest = useCallback(
    async (
      config: AxiosRequestConfig,
      currentParams?: any
    ): Promise<AxiosResponse<T>> => {
      const finalParams = currentParams ?? defaultParams;

      if (formData) {
        return axiosInstance[method](url, formData, config);
      }
      if (method === "get" || method === "delete") {
        return axiosInstance[method](url, { ...config, params: finalParams });
      }
      return axiosInstance[method](url, finalParams, config);
    },
    [method, url, formData, defaultParams]
  );

  // fetchData
  const fetchData = useCallback(
    async (customParams?: any): Promise<T> => {
      activeCallRef.current = true;
      setLoadingWithDelay(true);
      setError(null);
      try {
        console.log("api: ", url);
        console.log(
          "fetchData called with params:",
          customParams ?? defaultParams
        );
        const token = zustandMMKVStorage.getItem("token");
        const config = token
          ? createAxiosConfig(token.toString())
          : createAxiosConfig();

        try {
          const response = await makeRequest(config, customParams);
          setData(response.data);
          return response.data;
        } catch (error) {
          if (axios.isAxiosError(error) && error.response?.status === 401) {
            const newToken = await refreshToken();
            if (!newToken) {
              onLogOut();
              showToast("Token refresh failed", ENumToastType.ERROR);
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
    },
    [createAxiosConfig, makeRequest, refreshToken, handleAxiosStatus, onLogOut]
  );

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
