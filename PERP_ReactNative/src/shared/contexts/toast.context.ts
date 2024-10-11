import { createContext, useState, useContext, ReactNode } from 'react';
import { ToastType } from '../enum/toast-type.enum';

// Định nghĩa kiểu cho toast state
export interface ToastState {
  message: string;
  visible: boolean;
  type: ToastType;
}

// Định nghĩa kiểu cho context
export interface ToastContextType {
  toast: ToastState;
  showToast: (message: string, type?: ToastType) => void;
}

// Tạo context với giá trị mặc định
export const ToastContext = createContext<ToastContextType | undefined>(undefined);

// Hook để tạo logic cho Toast
export const useToastLogic = (): ToastContextType => {
  const [toast, setToast] = useState<ToastState>({ visible: false, message: '', type: ToastType.INFO });

  const showToast = (message: string, type: ToastType = ToastType.INFO) => {
    setToast({ message, visible: true, type });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2000);
  };

  return { toast, showToast };
};

// Custom hook để sử dụng toast
export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};