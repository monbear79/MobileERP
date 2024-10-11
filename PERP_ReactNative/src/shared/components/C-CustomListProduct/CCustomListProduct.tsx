import { Dimensions, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import React, { useEffect, useState } from 'react'
import { FlatList } from "react-native-gesture-handler";

class CCustomListProductProps{
    data: any

}

const CCustomListProdut: React.FC<CCustomListProductProps> = ({data = []}) => {
    const [listData, setListData] = useState([])


    const handleItemClick = (item) => {
       
    }

    useEffect(() => {
        setListData([
            {barcode: '123456789', }
        ])
    },[data])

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

export default CCustomListProdut