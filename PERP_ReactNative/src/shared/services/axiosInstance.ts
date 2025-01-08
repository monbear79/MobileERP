
import axios from 'axios';
import { DEFAULT_CONFIG } from '../constant/value.const';

// Create an Axios instance with a base URL and any default headers
const axiosInstance = axios.create({
    baseURL: DEFAULT_CONFIG.SERVICE_BASE_URL, // Replace with your API base URL
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
});

// Add request interceptor
axiosInstance.interceptors.request.use(
    config => {
        // Giảm thiểu overhead
        config.metadata = { startTime: performance.now() };
        
        // Nén dữ liệu
        if (config.data) {
            config.data = JSON.stringify(config.data);
        }

        return config;
    },
    error => Promise.reject(error)
);

// Add response interceptor - log time and handle timeout
axiosInstance.interceptors.response.use(response => {
    const duration = performance.now() - response.config.metadata.startTime; // Calculate elapsed time
    // console.log(`API ${response.config.url} took ${duration} ms`); // Log time taken
    return response;
}, error => {
    const duration = performance.now() - error.config.metadata.startTime; // Calculate elapsed time
    // if (error.code === 'ECONNABORTED') {
    //     console.error(`API ${error.config.url} timed out after ${duration} ms`); // Log timeout
    // } else {
    //     console.error(`API ${error.config.url} failed after ${duration} ms`); // Log other errors
    // }
    return Promise.reject(error);
});

export default axiosInstance;