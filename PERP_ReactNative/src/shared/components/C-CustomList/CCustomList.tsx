import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, Image, FlatList, TouchableOpacity } from 'react-native';

export function CCustomList({data}){
    const [listData, setListData] = useState()

    useEffect(() => {
        setListData(data)
    },[data])

    const handleItemClick = (item) => {
        console.log(item);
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