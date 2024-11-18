import { zustandMMKVStorage } from "@/shared/utils/storage";
import * as React from "react"
import { useEffect, useState } from "react";
import { Animated, Image, StyleSheet, Text, TouchableWithoutFeedback, View } from "react-native";
import { useFunctionCacheStore } from "@/shared/services/store/function-cache.store";

const PFunctionDashboardItem = ({dataFunction, navigation })  =>{
    const slideAnim = useState(new Animated.Value(0))[0];
    const [imageLoaded, setImageLoaded] = useState(false);

    const setCurrentFunction = useFunctionCacheStore(state => state.setCurrentFunction);
    const onPress = () => {
        if (dataFunction) {
            setCurrentFunction(dataFunction);
            // zustandMMKVStorage.setItem("FunctionInModule",JSON.stringify(dataFunction))
            navigation.navigate(dataFunction.DLLPackage,{dataFunction});
        }
    }

    // Preload image
    useEffect(() => {
        const prefetchImage = async () => {
            try {
                if(dataFunction){
                    await Image.prefetch(dataFunction.ImageSetting);
                }
                
                setImageLoaded(true);
                Animated.timing(slideAnim, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                }).start();
            } catch (error) {
                console.error('Error loading image:', error);
            }
        };

        prefetchImage();
    }, []);
    
    return (
        dataFunction ? (
        <TouchableWithoutFeedback onPress={onPress}>
            <View style={styleFunctionItem.card}>
                <View style={styleFunctionItem.imageContainer}>
                    {/* Placeholder */}
                    <View style={[
                        styleFunctionItem.imagePlaceholder,
                        !imageLoaded && { opacity: 1 }
                    ]} />
                    
                    {imageLoaded && (
                        <View style={styleFunctionItem.imageWrapper}>
                          <Image
                                source={{ uri: dataFunction.ImageSetting }}
                                style={styleFunctionItem.imageFunction}
                                resizeMode="cover"
                            />
                            <Animated.View
                                style={[
                                    styleFunctionItem.maskLayer,
                                    {
                                        transform: [{
                                            translateY: slideAnim.interpolate({
                                                inputRange: [0, 1],
                                                outputRange: [0, 70]
                                            })
                                        }]
                                    }
                                ]}
                            />
                        </View>
                    )}
                </View>
                <Text style={styleFunctionItem.nameFunction}>
                    {dataFunction.Vietnamese}
                </Text>
            </View>
        </TouchableWithoutFeedback> ) : null
    )
}

const styleFunctionItem = StyleSheet.create({
    card: {
        marginTop: 50,
        alignItems: 'center',
    },
    imageContainer: {
        height: 70,
        width: 70,
        marginBottom: 5,
    },
    imageWrapper: {
        height: '100%',
        width: '100%',
        overflow: 'hidden',
        position: 'absolute',
    },
    imageFunction: {
        height: '100%',
        width: '100%',
    },
    imagePlaceholder: {
        height: '100%',
        width: '100%',
        backgroundColor: 'white',
        position: 'absolute',
        opacity: 0,
    },
    maskLayer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'white',
    },
    nameFunction: {
        textAlign: 'center',
        color: 'black',
        fontSize: 12,
        lineHeight: 16,
        height: 32,
    }
})

export default PFunctionDashboardItem