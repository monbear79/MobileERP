import { zustandMMKVStorage } from "@/shared/utils/storage";
import * as React from "react"
import { useEffect, useState } from "react";
import { Alert, Animated, Image, StyleSheet, Text, TouchableWithoutFeedback, View } from "react-native";
import { useFunctionCacheStore } from "@/shared/services/store/function-cache.store";
import MFunctionModuleModel from "../models/M-FunctionModule.model";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import MShiftModel from "../models/M-Shift.model";
import Validator from "@/shared/utils/dataValidate";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import MReponseModel from "@/shared/models/M-Reponse.model";


interface CFunctionDashboardItemProps {
    dataFunction: MFunctionModuleModel;
    navigation: any;
}
  
const PFunctionDashboardItem: React.FC<CFunctionDashboardItemProps> = ({ dataFunction, navigation }) => {
    const slideAnim = useState(new Animated.Value(0))[0];
    const [imageLoaded, setImageLoaded] = useState(false);
    const [defaultImage] = useState(require('@/assets/images/hachi-logo.png'));

    //api service

    const handleFormat = (dataFunction) => {
        if(dataFunction && dataFunction.DLLPackage === ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION){
            return dataFunction
        }else{
            return null
        }
    }

    //api service
    const dataFormat = handleFormat(dataFunction)
    const apiFunction = useApiFunction(dataFormat,false);
    // api call
    const APICheckShiftOpen = apiFunction?.CheckShiftOpen();

    //value
    const shift = new MShiftModel();
    const deviceCode = zustandMMKVStorage.getItem('IMEI');

    //set cache api cho từng function
    const setCurrentFunction = useFunctionCacheStore(state => state.setCurrentFunction);
   
     //Dialog
     const [showDialog, setShowDialog] = React.useState(false)
     const [messageDialog, setMessageDialog] = React.useState('')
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

   

    const onPress = async () => {
        if (dataFunction) {
            setCurrentFunction(dataFunction);
            if(dataFunction.DLLPackage === ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION){
                if (deviceCode) {
                    try {
                        shift.MaxID = JSON.parse(deviceCode.toString())
                        const result:MReponseModel = await APICheckShiftOpen.fetchData(shift);
                        if (result.StatusCode == 0) {
                            navigation.navigate(ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION);
                            if(result.ObjectReturn == 0){
                                navigation.navigate(ENUM_SCREEN_NAME.LOYAL_CUSTOMER_SCREEN)
                            }
                        } else {
                            setShowDialog(true);
                            setMessageDialog(result.ErrorString)
                        }
                    } catch (error) {
                        setShowDialog(true);
                        setMessageDialog(error)
                    }
                }
            }else{
                navigation.navigate(dataFunction.DLLPackage,{dataFunction})
            }
        }
    }

    const handleCloseDialog = () => {
        setShowDialog(false); // Đóng modal
    };
    
    return (
        dataFunction ? (
        <TouchableWithoutFeedback onPress={() => onPress() }>
            <View style={styleFunctionItem.card}>
            <CDialog visible={showDialog} onClose={handleCloseDialog} title="Thông báo" message={messageDialog} />
                <View style={styleFunctionItem.imageContainer}>
                <View style={[
                        styleFunctionItem.imagePlaceholder,
                        !imageLoaded && { opacity: 1 }
                    ]}/>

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
        </TouchableWithoutFeedback> ) : <Text>Không có dữ liệu</Text>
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