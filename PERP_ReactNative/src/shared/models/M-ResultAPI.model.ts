export interface ApiHookResult<T> {
    fetchData: (param?:any) => Promise<T | void>;
    data: T | null;
    loading: boolean;
    error: string | null;
    // reset: () => void;
}