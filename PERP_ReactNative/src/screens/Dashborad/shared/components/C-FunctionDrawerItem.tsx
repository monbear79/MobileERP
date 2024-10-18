import * as React from "react"
import { useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native"

const CFunctionDrawerItem = ({dataFunction, navigation })  =>{
    const onPress = () => {
        if (dataFunction) {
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
        <TouchableOpacity 
        style={[isPressed ? styleFunctionItem.btnPressed : {}]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.5}
        onPress={onPress}>
            <View style={styleFunctionItem.card}>
                <Image 
                    style={styleFunctionItem.imageFunction}
                    source={{
                        uri: dataFunction.ImageSetting
                    }}
                    // tintColor="white"
                />
                <Text style={styleFunctionItem.nameFunction}>
                    {dataFunction.Vietnamese}
                </Text>
            </View>
            {/* <Text style={{ fontSize: 24 }}>This is some sample text</Text>
            <Text style={{ fontSize: 24 }}>This is some sample text</Text>
            <Text style={{ fontSize: 24 }}>This is some sample text</Text>
            <Text style={{ fontSize: 24 }}>This is some sample text</Text>
            <Text style={{ fontSize: 24 }}>This is some sample text</Text>
            <Text style={{ fontSize: 24 }}>This is some sample text</Text>
            <Text style={{ fontSize: 24 }}>This is some sample text</Text>
            <Text style={{ fontSize: 24 }}>This is some sample text</Text>
            <Text style={{ fontSize: 24 }}>This is some sample text</Text>
            <Text style={{ fontSize: 24 }}>This is some sample text</Text> */}
        </TouchableOpacity>
        
        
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
        height: 20,
        width: 20,
        marginRight: 10,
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