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

  isValidDate: (dateString: string): boolean => {
      const dateRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[012])\/(19|20)\d\d$/;
      return dateRegex.test(dateString);
    }
  
};
  
export default Validator;