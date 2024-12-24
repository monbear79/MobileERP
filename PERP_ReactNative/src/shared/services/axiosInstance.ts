
import axios from 'axios';
import { DEFAULT_CONFIG } from '../constant/value.const';

// Create an Axios instance with a base URL and any default headers
const axiosInstance = axios.create({
    baseURL: DEFAULT_CONFIG.SERVICE_BASE_URL, // Replace with your API base URL
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add request interceptor
axiosInstance.interceptors.request.use(config => {
    config.metadata = { startTime: new Date() }; // Record start time
    return config;
});

// Add response interceptor
axiosInstance.interceptors.response.use(response => {
    const endTime = new Date();
    const duration = endTime.getTime() - response.config.metadata!.startTime.getTime(); // Calculate elapsed time
    console.log(`API ${response.config.url} took ${duration} ms`); // Log time taken
    return response;
}, error => {
    const endTime = new Date();
    const duration = endTime.getTime() - error.config.metadata!.startTime.getTime(); // Calculate elapsed time
    console.log(`API ${error.config.url} failed after ${duration} ms`); // Log time taken
    return Promise.reject(error);
});

export default axiosInstance;