export interface ApiHookResult<T> {
    fetchData: () => Promise<T | undefined>;
    data: T | null;
    loading: boolean;
    error: string | null;
}