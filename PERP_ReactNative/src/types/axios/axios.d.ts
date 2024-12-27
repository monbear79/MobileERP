import 'axios';

declare module 'axios' {
    export interface AxiosRequestConfig {
        metadata?: {
            startTime: number;
            requestId?: string;
            additionalInfo?: Record<string, any>;
        };
    }
}