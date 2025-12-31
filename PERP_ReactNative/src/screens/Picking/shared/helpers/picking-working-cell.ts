// picking-working-cell.ts
import { zustandMMKVStorage } from "@/shared/utils/storage";

const KEY = "PICKING.WORKING_CELL";

export const setWorkingCell = (cell: any) => {
  zustandMMKVStorage.setItem(KEY, JSON.stringify(cell));
};

export const getWorkingCell = async (): Promise<any | null> => {
  const raw = await zustandMMKVStorage.getItem(KEY);

  if (!raw) return null;
  return JSON.parse(raw);
};


export const clearWorkingCell = () => {
  zustandMMKVStorage.removeItem(KEY);
};
