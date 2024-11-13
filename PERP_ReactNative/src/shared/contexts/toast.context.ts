import { createContext, useState, useContext, ReactNode, useCallback } from 'react';
import { ENumToastType } from '../enum/toast-type.enum';

// Định nghĩa kiểu cho toast message
export interface ToastMessage {
  id: number;
  message: string;
  type: ENumToastType;
  timestamp: number;
}

// Định nghĩa kiểu cho context
export interface ToastContextType {
  toast: ToastMessage | null;
  showToast: (message: string, type?: ENumToastType) => void;
}

// Tạo context với giá trị mặc định
export const ToastContext = createContext<ToastContextType | undefined>(undefined);

// Hook để tạo logic cho Toast
export const useToastLogic = (): ToastContextType => {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [toastTimer, setToastTimer] = useState<NodeJS.Timeout | null>(null);

  const showToast = useCallback((message: string, type: ENumToastType = ENumToastType.INFO) => {
    // Nếu có timer cũ, clear nó đi
    if (toastTimer) {
      clearTimeout(toastTimer);
    }

    const newToast: ToastMessage = {
      id: Date.now(), 
      message,
      type,
      timestamp: Date.now()
    };

    // Đặt toast mới
    setToast(newToast);

    // Tạo timer mới
    const timer = setTimeout(() => {
      setToast(null);
    }, 2000); // Thời gian hiển thị mặc định

    // Lưu timer để có thể clear nếu cần
    setToastTimer(timer);
  }, [toastTimer]);

  return { 
    toast, 
    showToast 
  };
};

// Custom hook để sử dụng toast
export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};