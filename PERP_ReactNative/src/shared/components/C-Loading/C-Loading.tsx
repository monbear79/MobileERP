import React from 'react';
import { View, ActivityIndicator, StyleSheet, Dimensions } from 'react-native';

const CLoading = ({ loading }) => {
    if (!loading) return null;  
    return (
      <View style={styles.overlay}>
        <View style={[styles.container]}>
          <ActivityIndicator size="large" color="green" />
        </View>
      </View>
    );
  };
  
  const styles = StyleSheet.create({
    overlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.3)',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex:9999
    },
    container: {
      position: 'absolute',
      backgroundColor: 'white',
      padding: 20,
      borderRadius: 10,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });

export default CLoading;