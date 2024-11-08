
import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, StatusBar, Dimensions, Modal, Animated, Easing } from 'react-native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faLightbulb, faMoon, faTimes } from '@fortawesome/free-solid-svg-icons';
import { RNCamera } from 'react-native-camera';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const SCREEN_WIDTH = Dimensions.get('window').width;

const CScreenScanner = ({ visible, onClose, onScanComplete }) => {
    if (!visible) return null;
    
    const [flashMode, setFlashMode] = useState(0); // 0 là off, 1 là on

    useEffect(() => {
        const getFlashModeConstants = async () => {
          try {
            const { FlashMode } = await RNCamera.Constants;
            setFlashModeConstants(FlashMode);
          } catch (error) {
            console.error('Error getting FlashMode constants:', error);
          }
        };
        getFlashModeConstants();
      }, []);
      
      const [flashModeConstants, setFlashModeConstants] = useState(null);
      
      const toggleFlash = () => {
        if (flashModeConstants) {
          setFlashMode((prevMode) =>
            prevMode === flashModeConstants.off
              ? flashModeConstants.torch
              : flashModeConstants.off
          );
        }
      };

      const handleBarCodeRead = (event) => {
        if (event.data) {
            if (onScanComplete) {
                onScanComplete(event.data, event.type);
            }
            onClose();
        }
    };

    const scanLineAnimation = useRef(new Animated.Value(0)).current;
    const isMovingDown = useRef(true);

    useEffect(() => {
        // Hàm tạo animation
        const createAnimation = (toValue) => {
            return Animated.timing(scanLineAnimation, {
                toValue,
                duration: 2000,
                easing: Easing.linear,
                useNativeDriver: true,
            });
        };

        // Hàm chạy animation lên xuống
        const startAnimation = () => {
            const animation = createAnimation(isMovingDown.current ? 1 : 0);
            
            animation.start(() => {
                // Đảo chiều sau khi hoàn thành
                isMovingDown.current = !isMovingDown.current;
                startAnimation();
            });
        };

        startAnimation();

        // Cleanup khi component unmount
        return () => {
            scanLineAnimation.stopAnimation();
        };
    }, []);

    // Tính toán vị trí của thanh quét
    const scanLineTranslate = scanLineAnimation.interpolate({
        inputRange: [0, 1],
        outputRange: [0, SCREEN_WIDTH * 0.8] // Chiều cao của khung scan
    });

    return (
      <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
<View style={styles.container}>
            <StatusBar translucent backgroundColor="transparent" />
            <RNCamera
                style={styles.camera}
                type={RNCamera.Constants.Type.back}
                captureAudio={false}
                androidCameraPermissionOptions={{
                    title: 'Permission to use camera',
                    message: 'We need your permission to use your camera',
                    buttonPositive: 'Ok',
                    buttonNegative: 'Cancel',
                }}
                onBarCodeRead={handleBarCodeRead}
                flashMode={flashModeConstants ? flashMode : RNCamera.Constants.FlashMode.off}
            >
                <View style={styles.overlay}>
                    <View style={styles.unfocusedContainer}></View>
                    <View style={styles.middleContainer}>
                        <View style={styles.unfocusedContainer}></View>
                        <View style={styles.focusedContainer}>
                            {/* Khung scan */}
                            <View style={styles.cornerTL} />
                            <View style={styles.cornerTR} />
                            <View style={styles.cornerBL} />
                            <View style={styles.cornerBR} />
                            {/* Thanh quét */}
                            <Animated.View
                                    style={[
                                        styles.scanLine,
                                        {
                                            transform: [{
                                                translateY: scanLineTranslate
                                            }]
                                        }
                                    ]}
                                />
                        </View>
                        <View style={styles.unfocusedContainer}></View>
                    </View>
                    <View style={styles.unfocusedContainer}></View>
                </View>
            </RNCamera>

            <TouchableOpacity 
                style={styles.closeButton}
                onPress={onClose}
            >
                <FontAwesomeIcon icon={faTimes} size={24} color="white" />
            </TouchableOpacity>

            <TouchableOpacity 
                style={styles.flashButton}
                onPress={toggleFlash}
                >
                <FontAwesomeIcon 
                    icon={flashMode ? faMoon : faLightbulb} 
                    size={24} 
                    color="white" 
                />
</TouchableOpacity>
        </View>
    </Modal>
        
    );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    zIndex: 9999,
  },
    camera: {
        flex: 1,
        width: SCREEN_WIDTH,
        height: SCREEN_HEIGHT,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.1)',
    },
    unfocusedContainer: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.2)',
    },
    middleContainer: {
        flexDirection: 'row',
        height: SCREEN_WIDTH * 0.8, // Điều chỉnh kích thước khung scan
    },
    focusedContainer: {
        flex: 6,
    },
    closeButton: {
        position: 'absolute',
        top: 40,
        right: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10000,
    },
    // Các góc khung scan
    cornerTL: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: 20,
        height: 20,
        borderLeftWidth: 3,
        borderTopWidth: 3,
        borderColor: '#00FF00',
    },
    cornerTR: {
        position: 'absolute',
        top: 0,
        right: 0,
        width: 20,
        height: 20,
        borderRightWidth: 3,
        borderTopWidth: 3,
        borderColor: '#00FF00',
    },
    cornerBL: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        width: 20,
        height: 20,
        borderLeftWidth: 3,
        borderBottomWidth: 3,
        borderColor: '#00FF00',
    },
    cornerBR: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 20,
        height: 20,
        borderRightWidth: 3,
        borderBottomWidth: 3,
        borderColor: '#00FF00',
    },

     // Style cho thanh quét
     scanLine: {
        position: 'absolute',
        width: '100%',
        height: 2,
        backgroundColor: '#00FF00',
        opacity: 0.7,
    },

    //flash button
    flashButton: {
        position: 'absolute',
        top: 40,
        left: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10000,
      },
});

export default CScreenScanner;