
import React,{useEffect, useRef } from 'react';
import { Animated } from 'react-native';

const FormContainerAnimated = ({ show, children }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: show ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [show]);

  if (!show) return null;

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{
          translateY: fadeAnim.interpolate({
            inputRange: [0, 1],
            outputRange: [20, 0],
          }),
        }],
      }}
    >
      {children}
    </Animated.View>
  );
};
export default FormContainerAnimated;