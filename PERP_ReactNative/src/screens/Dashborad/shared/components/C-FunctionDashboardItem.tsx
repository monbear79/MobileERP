import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum"
import * as React from "react"
import { useState } from "react"
import { Dimensions, Image, StyleSheet, Text, TouchableWithoutFeedback, View } from "react-native"

const PFunctionDashboardItem = ({dataFunction, navigation })  =>{
   
    const onPress = () => {
        // const isScreenRegistered = navigation.getState().routeNames.includes(dataFunction.screenName);
        // console.log("Is screen registered:", isScreenRegistered);
        // console.log(navigation.getState().routeNames)
        if (dataFunction) {
            navigation.navigate(dataFunction.screenName);
        }
    }
    
    return (
        <TouchableWithoutFeedback onPress={onPress}>
            <View style={styleFunctionItem.card}>
                <Image 
                    style={styleFunctionItem.imageFunction}
                    source={{
                        uri: dataFunction.icon
                    }}
                />
                <Text style={styleFunctionItem.nameFunction}>
                    {dataFunction.nameDescription}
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