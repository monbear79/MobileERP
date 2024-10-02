import * as React from "react"
import { useState } from "react"
import { Dimensions, Image, StyleSheet, Text, TouchableWithoutFeedback, View } from "react-native"

const PFunctionDashboardItem = (props) =>{
    const {dataFunction} = props
    const onPress = () => {
        console.log(dataFunction);
    }
    return(
        <TouchableWithoutFeedback onPress={()=> onPress()}>
            <View style={styleFunctionItem.card}>
                <Image 
                    style={styleFunctionItem.imageFunction}
                    source={{
                        uri: dataFunction.icon
                    }}
                />
                <Text style={styleFunctionItem.nameFunction}>
                    {dataFunction.text}
                </Text>
            </View>
        </TouchableWithoutFeedback>
    )
}

const styleFunctionItem = StyleSheet.create({
    card:{
        width: 70,
        maxWidth: 70
    },
    imageFunction:{
        height: 70,
        width: 70
    },
    nameFunction:{
        textAlign: 'center',
        marginTop: 5,
        color: 'black'
    }
})

export default PFunctionDashboardItem