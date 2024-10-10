import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

interface AnimatedScreenWrapperProps {
  children: React.ReactNode;
}

const AnimatedScreenWrapper: React.FC<AnimatedScreenWrapperProps> = ({ children }) => {
  const navigation = useNavigation();
  const translateX = useSharedValue(100); // Sử dụng một shared value cho cả hai hướng
  const opacity = useSharedValue(0);

  const animateIn = () => {
    translateX.value = withTiming(0, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    opacity.value = withTiming(1, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
  };

  const animateOut = () => {
    translateX.value = withTiming(-100, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
    opacity.value = withTiming(0, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });
  };



  //todo
  const prevValue = React.useRef(0); // Khởi tạo giá trị trước đó là 0

  useFocusEffect(
    React.useCallback(() => {
      animateIn();
      const handleNavigationStateChange = (e) => {
        const value = e.data.state.history.length;
        // console.log(value); // Log giá trị hiện tại
  
        // Cập nhật giá trị trước đó trước khi kiểm tra
        prevValue.current = prevValue.current || 0; // Ensure prevValue is initialized
        const prevCurrentValue = prevValue.current;
        prevValue.current = value; // Update prevValue before checking the condition
  
        // Log giá trị trước đó và hiện tại
        // console.log('Previous Value:', prevCurrentValue, 'Current Value:', value);
  
       
            // animateOut();
      };
      const unsubscribe = navigation.addListener('state', handleNavigationStateChange);
      return () => {
        unsubscribe();
        animateOut();
      };
    }, [navigation])
  );


  //binding animation
  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      transform: [{ translateX: translateX.value }],
    };
  });

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      {children}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
});

export default AnimatedScreenWrapper;