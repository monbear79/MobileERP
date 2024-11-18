import { useFunctionCacheStore } from "@/shared/services/store/function-cache.store";
import * as React from "react"
import { useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native"

const CFunctionDrawerItem = ({dataFunction, navigation })  =>{
    const setCurrentFunction = useFunctionCacheStore(state => state.setCurrentFunction);
    const onPress = () => {
        if (dataFunction) {
            setCurrentFunction(dataFunction);
            // zustandMMKVStorage.setItem("FunctionInModule",JSON.stringify(dataFunction))
            navigation.navigate(dataFunction.DLLPackage,{dataFunction});
        }
    }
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