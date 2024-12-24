import React, { memo, useEffect, useRef, useCallback } from 'react';
import { View, ActivityIndicator, StyleSheet, Animated } from 'react-native';

// Define props interface
interface CLoadingProps {
  loading: boolean;
}

// Constants
const OVERLAY_BG = 'rgba(0,0,0,0.3)';
const SPINNER_COLOR = 'green';
const ANIMATION_DURATION = 200;

const CLoading: React.FC<CLoadingProps> = memo(({ loading }) => {
  // Refs
  const opacity = useRef(new Animated.Value(0)).current;
  const mounted = useRef(true);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const MIN_LOADING_TIME = 300; // Minimum time to show loading in ms
  // Animation handling
  const animateLoading = useCallback((toValue: number) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (toValue === 0) {
      // Add minimum delay before hiding
      timeoutRef.current = setTimeout(() => {
        Animated.timing(opacity, {
          toValue,
          duration: ANIMATION_DURATION,
          useNativeDriver: true,
        }).start();
      }, MIN_LOADING_TIME);
    } else {
      Animated.timing(opacity, {
        toValue,
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      }).start();
    }
  }, [opacity]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Loading state effect
  useEffect(() => {
    if (mounted.current && loading) {
      animateLoading(1);
    } else {
      animateLoading(0);
    }
  }, [loading, animateLoading]);

  // Cleanup effect
  useEffect(() => {
    return () => {
      mounted.current = false;
      opacity.setValue(0);
    };
  }, [opacity]);

  if (!loading) return null;

  return (
    <Animated.View style={[styles.overlay, { opacity }]}>
      <View style={styles.container}>
        <ActivityIndicator 
          size="large" 
          color={SPINNER_COLOR}
        />
      </View>
    </Animated.View>
  );
});

// Optimized styles
const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: OVERLAY_BG,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
    elevation: 2,
  },
  container: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    // iOS shadows
    // shadowColor: '#000',
    // shadowOffset: {
    //   width: 0,
    //   height: 2,
    // },
    // shadowOpacity: 0.25,
    // shadowRadius: 3.84,
    // Android shadow
    // elevation: 5,
  },
});

// Set display name for debugging
CLoading.displayName = 'CLoading';

export default CLoading;