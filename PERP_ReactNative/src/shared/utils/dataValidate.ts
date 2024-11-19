//type
type ValidatableInput = string | number | object;

//Export một đối tượng chứa tất cả các hàm kiểm tra
const Validator = {
// Định nghĩa các hàm kiểm tra

  isValidEmail: (email: string): boolean => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
  },
    
  isValidPassword: (password: string, minLength: number = 8): boolean => {
      return password.length >= minLength;
  },
    
  isValidPhoneNumber: (phoneNumber: string): boolean => {
      const phoneRegex = /^(0|\+84)(\s|\.)?((3[2-9])|(5[689])|(7[06-9])|(8[1-689])|(9[0-46-9]))(\d)(\s|\.)?(\d{3})(\s|\.)?(\d{3})$/;
      return phoneRegex.test(phoneNumber);
  },
    
  hasValue: (input: ValidatableInput): boolean => {
    if (typeof input === 'string') {
      // Kiểm tra string
      return input.trim().length > 0;
    } else if (typeof input === 'number') {
      // Kiểm tra number
      return !isNaN(input) && input !== null && input !== undefined;
    } else if (typeof input === 'object' && input !== null) {
      // Kiểm tra object
      return Object.keys(input).length > 0 && Object.values(input).every(value => 
        value !== null && value !== undefined && value !== ''
      );
    }
  
    return false;
  },
  
  hasListValue: (arr: any[], options?: {
      minLength?: number,
      maxLength?: number,
      validator?: (item: any) => boolean
    }): boolean => {
      if (!Array.isArray(arr)) {
        return false;
      }

      if (options?.minLength !== undefined && arr.length < options.minLength) {
        return false;
      }

      if (options?.maxLength !== undefined && arr.length > options.maxLength) {
        return false;
      }

      if (options?.validator) {
        return arr.every(item => options.validator!(item));
      }

      return true;
    },

    /**
 * Định dạng ngày tháng
 * @param dateString Chuỗi ngày tháng đầu vào
 * @param format Định dạng xuất (mặc định là 'dd/MM/yyyy HH:mm:ss')
 * @returns Chuỗi ngày tháng đã định dạng
 */
  formatDate: (
    dateString: string | Date | null | undefined, 
    format: 'full' | 'date' | 'time' = 'full'
  ): string => {
    // Kiểm tra date hợp lệ
    if (!dateString) return 'Chưa có thông tin';
    
    try {
      // Chuyển đổi sang đối tượng Date
      const date = dateString instanceof Date 
        ? dateString 
        : new Date(dateString);
      
      // Kiểm tra date có hợp lệ không
      if (isNaN(date.getTime())) {
        return 'Ngày không hợp lệ';
      }

      // Các options định dạng
      const baseOptions: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      };

      // Tùy chọn định dạng
      switch (format) {
        case 'date':
          return date.toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
          });
        
        case 'time':
          return date.toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          });
        
        default:
          return date.toLocaleString('vi-VN', baseOptions);
      }
    } catch (error) {
      console.error('Lỗi định dạng ngày:', error);
      return 'Lỗi định dạng ngày';
    }
  },

/**
 * So sánh hai ngày có cùng ngày không
 * @param date1 Ngày thứ nhất
 * @param date2 Ngày thứ hai
 * @returns Boolean
 */
isSameDay: (date1: Date | string, date2: Date | string): boolean => {
  const d1 = date1 instanceof Date ? date1 : new Date(date1);
  const d2 = date2 instanceof Date ? date2 : new Date(date2);

  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
},

/**
 * Tính khoảng cách thời gian từ ngày hiện tại
 * @param dateString Ngày cần tính
 * @returns Chuỗi khoảng cách thời gian
 */
getTimeAgo: (dateString: string | Date): string => {
  const date = dateString instanceof Date 
    ? dateString 
    : new Date(dateString);
  
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 60) {
    return `${diffSeconds} giây trước`;
  } else if (diffMinutes < 60) {
    return `${diffMinutes} phút trước`;
  } else if (diffHours < 24) {
    return `${diffHours} giờ trước`;
  } else {
    return `${diffDays} ngày trước`;
  }
},
/**
 * Format số theo định dạng Việt Nam
 * @param number Số cần format
 * @param options Các tùy chọn format
 * @returns Chuỗi số đã format
 */
formatNumber : (
  number: number | string | null | undefined, 
  options?: {
    decimals?: number;
    currency?: boolean;
  }
): string => {
  // Xử lý trường hợp null, undefined hoặc không phải số
  if (number === null || number === undefined) return '';
  
  // Chuyển đổi sang số
  const num = typeof number === 'string' ? parseFloat(number) : number;
  
  // Kiểm tra số hợp lệ
  if (isNaN(num)) return '';

  // Cấu hình mặc định
  const {
    decimals = 0,  // Số chữ số thập phân
    currency = false // Có phải định dạng tiền tệ không
  } = options || {};

  // Format số
  const formattedNumber = new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: true
  }).format(num);

  // Trả về số đã format
  return currency ? formattedNumber : formattedNumber;
},
  
};
  
export default Validator;