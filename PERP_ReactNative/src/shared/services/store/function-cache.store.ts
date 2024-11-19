// src/services/store/function-cache.store.ts
import { create, StateCreator } from 'zustand';
import { createJSONStorage, persist,PersistOptions  } from 'zustand/middleware';
import { zustandMMKVStorage } from '@/shared/utils/storage';
import MFunctionModuleModel from '@/screens/Dashborad/shared/models/M-FunctionModule.model';
import { ENUM_FUNCTION_NAME } from '@/shared/enum/function-name.enum';


interface FunctionCacheState {
    currentDLLPackage: string;
    setCurrentFunction: (functionData: MFunctionModuleModel) => void;
    clearCurrentFunction: () => void;
}

const generateCacheKey = (DLLPackage: string) => DLLPackage;

// type FunctionCachePersist = (
//     config: StateCreator<FunctionCacheState>,
//     options: PersistOptions<FunctionCacheState>
// ) => StateCreator<FunctionCacheState>;

export const useFunctionCacheStore = create<FunctionCacheState>()(
    persist(
        (set, get) => ({
            currentDLLPackage: null,
            
            setCurrentFunction: (functionData: MFunctionModuleModel) => {
                const prevDLLPackage = get().currentDLLPackage;
                
                if (prevDLLPackage && prevDLLPackage !== functionData.DLLPackage) {
                    const oldCacheKey = generateCacheKey(prevDLLPackage);
                    //Kiểm tra nếu là bán hàng EDA thì sẽ không remove vì đóng ca không nằm trong list function 
                   if(oldCacheKey !== ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION){
                       zustandMMKVStorage.removeItem(oldCacheKey);
                   }
                }

                const newCacheKey = generateCacheKey(functionData.DLLPackage);
                zustandMMKVStorage.setItem(newCacheKey, JSON.stringify(functionData));
                
                set({ currentDLLPackage: functionData.DLLPackage });
            },

            clearCurrentFunction: () => {
                const currentId = get().currentDLLPackage;
                if (currentId) {
                    const cacheKey = generateCacheKey(currentId);
                    zustandMMKVStorage.removeItem(cacheKey);
                }
                set({ currentDLLPackage: null });
            }
        }),
        {
            name: 'function-cache-storage',
            storage: createJSONStorage(() => zustandMMKVStorage),
            
        }
    )
);