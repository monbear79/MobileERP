
import * as React from "react"
import { Image, StyleSheet, Text, TouchableWithoutFeedback, View } from "react-native"

const PFunctionDashboardItem = ({dataFunction, navigation })  =>{
   
    const onPress = () => {
        if (dataFunction) {
            navigation.navigate(dataFunction.DLLPackage,{dataFunction});
        }
    }
    
    return (
        <TouchableWithoutFeedback onPress={onPress}>
            <View style={styleFunctionItem.card}>
                <Image 
                    style={styleFunctionItem.imageFunction}
                    source={{
                        uri: dataFunction.ImageSetting
                    }}
                />
                <Text style={styleFunctionItem.nameFunction}>
                    {dataFunction.Vietnamese}
                </Text>
            </View>
        </TouchableWithoutFeedback>
    )
}

const styleFunctionItem = StyleSheet.create({
    card: {
        marginTop: 50,
        alignItems: 'center',
    },
    imageFunction: {
        height: 70,
        width: 70,
        marginBottom: 5,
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