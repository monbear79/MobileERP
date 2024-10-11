import React, { ReactNode } from 'react';
import { ToastContext, useToastLogic } from '@/shared/contexts/toast.context';

interface ToastProviderProps {
  children: ReactNode;
}

export const ToastProvider: React.FC<ToastProviderProps> = ({ children }) => {
  const toastLogic = useToastLogic();

  return (
    <ToastContext.Provider value={toastLogic}>
      {children}
    </ToastContext.Provider>
  );
};