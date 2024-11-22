import { useFunctionCacheStore } from "@/shared/services/store/function-cache.store";
import * as React from "react"
import { useState } from "react";
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MFunctionModuleModel from "../models/M-FunctionModule.model";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import Validator from "@/shared/utils/dataValidate";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import MShiftModel from "../models/M-Shift.model";
import MReponseModel from "@/shared/models/M-Reponse.model";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";

interface CFunctionDashboardItemProps {
    dataFunction: MFunctionModuleModel;
    navigation: any;
}
  
const CFunctionDrawerItem : React.FC<CFunctionDashboardItemProps> = ({ dataFunction, navigation }) => {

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


    //Dialog
     const [showDialog, setShowDialog] = React.useState(false)
     const [messageDialog, setMessageDialog] = React.useState('')

    const setCurrentFunction = useFunctionCacheStore(state => state.setCurrentFunction);


    

    const onPress = async () => {
        if (dataFunction) {
            setCurrentFunction(dataFunction);
            if(dataFunction.DLLPackage === ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION){
                if (deviceCode) {
                    try {
                        shift.MaxID = JSON.parse(deviceCode.toString())
                        const result = await APICheckShiftOpen.fetchData(shift);
                        if (result.StatusCode == 0) {
                            navigation.navigate(ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION);
                            navigation.navigate(ENUM_SCREEN_NAME.LOYAL_CUSTOMER_SCREEN)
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

    const [isPressed, setIsPressed] = useState(false);
	  const handlePressIn = () => {
		setIsPressed(true); // Thay đổi trạng thái khi nhấn
	  };
	
	  const handlePressOut = () => {
		setIsPressed(false); // Đặt lại trạng thái khi nhả tay
	  };
    
      
    
    return (
        dataFunction ? (
            <TouchableOpacity 
                style={[isPressed ? styleFunctionItem.btnPressed : {}]}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                activeOpacity={0.5}
                onPress={onPress}
            >
                <View style={styleFunctionItem.card}>
                <CDialog visible={showDialog} onClose={handleCloseDialog} title="Thông báo" message={messageDialog} />
                    <View style={styleFunctionItem.imageFunction}>
                        <Image 
                            style={styleFunctionItem.image}
                            source={{
                                uri: dataFunction.ImageSetting
                            }}
                            // tintColor="white"
                        />
                    </View>
                   
                   <Text style={styleFunctionItem.nameFunction}>
                        {dataFunction.Vietnamese}
                    </Text>
                    
                </View>
              
            </TouchableOpacity>
        ) : null
        
        
        
    )
}

const styleFunctionItem = StyleSheet.create({
    card: {
        height: 50,
		width: '100%',
		padding: 10,
		flexDirection: 'row',
		alignItems:'center',
		color: 'white',
    },
    // btnNormal: {
	// 	backgroundColor: 'blue', // Màu nền bình thường
	// },
	  btnPressed: {
		backgroundColor: 'silver', // Màu nền khi nhấn
	},
    imageFunction: {
        backgroundColor:"white",
        marginRight: 10,
        padding:1,
        borderRadius:2
    },
    image:{
       
        height: 20,
        width: 20,
    },
    nameFunction: {
        color:'white',
        fontSize: 14,
        lineHeight: 16,
        height: 32,
        marginTop:15
    }
})

export default CFunctionDrawerItem