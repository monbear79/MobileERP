import { createContext, useState, useContext, ReactNode, useCallback, useRef } from 'react';
import { ENumToastType } from '../enum/toast-type.enum';

export interface ToastMessage {
  id: number;
  message: string;
  type: ENumToastType;
  timestamp: number;
  count?: number; // Thêm thuộc tính để theo dõi số lần lặp
}

export interface ToastContextType {
  toast: ToastMessage | null;
  showToast: (message: string, type?: ENumToastType) => void;
}

export const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToastLogic = (): ToastContextType => {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastQueueRef = useRef<ToastMessage[]>([]);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isProcessingRef = useRef(false);

  const processNextToast = useCallback(() => {
    // Nếu đang xử lý hoặc queue rỗng, thoát
    if (isProcessingRef.current || toastQueueRef.current.length === 0) {
      return;
    }

    // Đánh dấu đang xử lý
    isProcessingRef.current = true;

    // Lấy toast đầu tiên trong queue
    const nextToast = toastQueueRef.current.shift();
    
    if (nextToast) {
      // Hiển thị toast
      setToast(nextToast);

      // console.log(nextToast.count )
      // Tính toán thời gian hiển thị dựa trên số lần lặp
      const displayTime = nextToast.count 
        ? Math.min(nextToast.count * 2000, 3000)  // Tăng dần, tối đa 3 giây
        : 2000;  // Thời gian mặc định

      // Đặt timeout với thời gian hiển thị động
      timeoutRef.current = setTimeout(() => {
        // Ẩn toast hiện tại
        setToast(null);

        // Đặt timeout ngắn để tạo hiệu ứng chuyển đổi
        setTimeout(() => {
          // Đánh dấu đã xong việc xử lý
          isProcessingRef.current = false;
          
          // Kiểm tra và xử lý toast tiếp theo
          processNextToast();
        }, 100); // Thời gian chuyển đổi ngắn
      }, displayTime);
    }
  }, []);

  const showToast = useCallback((message: string, type: ENumToastType = ENumToastType.INFO) => {
    // Tìm toast trùng trong queue
    const existingToastIndex = toastQueueRef.current.findIndex(
      t => t.message === message && t.type === type
    );

    if (existingToastIndex !== -1) {
      // Nếu đã tồn tại, tăng count
      const updatedToasts = [...toastQueueRef.current];
      const existingToast = updatedToasts[existingToastIndex];
      existingToast.count = (existingToast.count || 1) + 1;
      existingToast.timestamp = Date.now();
      toastQueueRef.current = updatedToasts;
    } else {
      // Nếu chưa tồn tại, thêm mới
      const newToast: ToastMessage = {
        id: Date.now(), 
        message,
        type,
        timestamp: Date.now(),
        count: 1
      };

      // Thêm toast mới vào queue
      toastQueueRef.current.push(newToast);
    }

    // Nếu không có toast đang xử lý, bắt đầu xử lý
    if (!isProcessingRef.current) {
      processNextToast();
    }
  }, [processNextToast]);

  // Cleanup khi component unmount
  useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  }, []);

  return { 
    toast, 
    showToast 
  };
};

export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
