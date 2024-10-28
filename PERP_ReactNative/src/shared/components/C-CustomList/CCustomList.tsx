import { ENUM_SCREEN_NAME } from '@/shared/enum/screen-name.enum';
import { zustandMMKVStorage } from '@/shared/utils/storage';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { AsyncLocalStorage } from 'async_hooks';
import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, Image, FlatList, TouchableOpacity } from 'react-native';

class CCustomListProp {
    data: any
    type?: number
    textField?: string
    valueField?: string
}

const CCustomList:React.FC<CCustomListProp> = ({data, type, textField}) => {
    const [listData, setListData] = useState()
    const [typeData, setTypeData] = useState(-1)
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();

    useEffect(() => {
        setListData(data)
        setTypeData(type)
    },[data])

    const handleItemClick = async (item) => {
        if(typeData == 0){
            await zustandMMKVStorage.setItem('warehouseReceive', JSON.stringify(item) )
            navigation.navigate(ENUM_SCREEN_NAME.RECEIVERTRANFER_DETAIL_SCREEN,{item})
        }else if(typeData == 1){
            navigation.navigate(ENUM_SCREEN_NAME.DELIVERY_SHIPPING_DETAIL_SREEN,{item})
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
                    style={styles.textItem}>{item[textField]}</Text>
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
        fontSize: 14,
        color:'black'
    }
})

export default CCustomList