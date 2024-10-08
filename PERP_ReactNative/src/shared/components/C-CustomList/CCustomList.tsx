import { ENUM_SCREEN_NAME } from '@/shared/enum/screen-name.enum';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, Image, FlatList, TouchableOpacity } from 'react-native';

export function CCustomList({data, type}){
    const [listData, setListData] = useState()
    const [typeData, setTypeData] = useState()
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();

    useEffect(() => {
        setListData(data)
        setTypeData(type)
    },[data])

    const handleItemClick = (item) => {
        console.log(typeData);
        if(typeData == 0){
            navigation.navigate(ENUM_SCREEN_NAME.RECEIVERTRANFER_DETAIL_SCREEN)
        }else if(typeData == 1){
            navigation.navigate(ENUM_SCREEN_NAME.DELIVERY_SHIPPING_DETAIL_SREEN)
        }
    }
      
    return(
        <View style={styles.container}>
            <FlatList
                data={data}
                numColumns={1}
                keyExtractor={(item, index) => index.toString()}
                showsVerticalScrollIndicator={false}
                scrollEnabled={true}
                renderItem={({ item }) =>
                <TouchableOpacity onPress={() => handleItemClick(item)} style={styles.itemContainer}>
                    <Text 
                        numberOfLines={1} 
                        ellipsizeMode='tail' 
                    style={styles.textItem}>{item.text}</Text>
                </TouchableOpacity>
                }
            />
        </View>
    )
}

const styles = StyleSheet.create({
    container:{
        // padding: 10
        backgroundColor:'white'
    },

    itemContainer:{
        height: 40,
        flexDirection:'row',
        alignItems:'center',
        borderBottomWidth: 0.5,
        marginBottom: 20
    },
    textItem:{
        fontSize: 18,
        color:'black'
    }
})