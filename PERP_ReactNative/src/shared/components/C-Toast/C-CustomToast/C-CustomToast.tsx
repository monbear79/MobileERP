import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useToast } from '@/shared/contexts/toast.context';
import { palette } from '@/theme/themes';
import { ENumToastType } from '@/shared/enum/toast-type.enum';

const CToast: React.FC = () => {
  const { toast } = useToast();
  const opacity = React.useRef(new Animated.Value(0)).current;

  // Animation effect
  React.useEffect(() => {
    if (toast) {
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
  }, [toast]);

  // Không hiển thị nếu không có toast
  if (!toast) return null;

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

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <Text 
        style={[
          styles.text, 
          { 
            backgroundColor: getBackgroundColor(),
            color: toast.type === ENumToastType.INFO ? 'black' : 'white'
          }
        ]}
      >
        {toast.message}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    transform: [{ translateY: -50 }],
    alignItems: 'center',
    zIndex: 9999,
  },
  text: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    color: 'white',
    textAlign: 'center',
    padding: 10,
    borderRadius: 10,
    maxWidth: '80%',
  },
});

export default CToast;