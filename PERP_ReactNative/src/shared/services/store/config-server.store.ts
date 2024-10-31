import {create} from 'zustand';
import { DEFAULT_CONFIG } from '@/shared/constant/value.const';


interface ConfigState {
  AUTHEN_BASE_URL: string;
  SERVICE_BASE_URL: string;
  setConfig: (authenBaseUrl: string, serviceBaseUrl: string) => void;
}


export const useConfigStore = create<ConfigState>((set) => ({
  AUTHEN_BASE_URL: DEFAULT_CONFIG.AUTHEN_BASE_URL,
  SERVICE_BASE_URL: DEFAULT_CONFIG.SERVICE_BASE_URL,
  setConfig: (authenBaseUrl, serviceBaseUrl) => set({ AUTHEN_BASE_URL: authenBaseUrl, SERVICE_BASE_URL: serviceBaseUrl }),
}));