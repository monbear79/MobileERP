import * as React from "react"
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native"

const CFunctionDrawerItem = ({dataFunction, navigation })  =>{
    const onPress = () => {
        if (dataFunction) {
            navigation.navigate(dataFunction.DLLPackage,{dataFunction});
        }
    }
    
    return (
        <TouchableOpacity onPress={onPress}>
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