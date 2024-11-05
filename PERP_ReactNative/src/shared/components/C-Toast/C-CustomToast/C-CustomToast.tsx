import React from 'react';
import { View, Text, StyleSheet, Animated, } from 'react-native';
import { useToast } from '@/shared/contexts/toast.context';
import { palette } from '@/theme/themes';
import { ENumToastType } from '@/shared/enum/toast-type.enum';

const CToast: React.FC = () => {
  const { toast } = useToast();
  const opacity = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    if (toast.visible) {
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [toast.visible]);

  if (!toast.visible) return null;

  const getBackgroundColor = () => {
    switch (toast.type) {
      case ENumToastType.SUCCESS:
        return palette.Darkgreen_650;
      case ENumToastType.ERROR:
        return 'rgba(255, 0, 0, 1)';
      case ENumToastType.WARNING:
        return 'rgba(255, 165, 0, 1)';
      default:
        return palette.Gray_300;
    }
  };
  const getTextColor = () => {
    return toast.type == ENumToastType.INFO ? 'black': 'white';
  }

// todo
  // const getIcon = () => {
  //   switch (toast.type) {
  //     case ToastType.SUCCESS:
  //       return <Ionicons name="checkmark-circle" size={24} color="white" />;
  //     case ToastType.ERROR:
  //       return <Ionicons name="alert-circle" size={24} color="white" />;
  //     case ToastType.WARNING:
  //       return <Ionicons name="warning" size={24} color="white" />;
  //     default:
  //       return <Ionicons name="information-circle" size={24} color="white" />;
  //   }
  // };

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <Text style={[styles.text,{ backgroundColor: getBackgroundColor(), color: getTextColor()}]}>{toast.message}</Text>
    </Animated.View>
  );
};
  
const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%', // Đặt toast ở giữa theo chiều dọc
    transform: [{ translateY: -50 }], // Dịch chuyển lên một nửa chiều cao của toast để căn giữa chính xác
    alignItems: 'center',
    zIndex: 9999, // Đảm bảo toast hiển thị trên cùng
  },
  text: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)', // Thêm độ trong suốt
    color: 'white',
    textAlign: 'center',
    padding: 10,
    borderRadius: 10,
    maxWidth: '80%', // Giới hạn chiều rộng của toast
  },
});
  

export default CToast;