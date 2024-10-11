import { Button, Dimensions, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react';
import CCustomSearch from "@/shared/components/C-CustomSearch/CCustomSearch";
import styles from "./SrcInventoryCheckListStyles";
import { useNavigation } from "@react-navigation/native";
import { CCustomList } from "@/shared/components/C-CustomList/CCustomList";

const SrcInventoryCheckList: React.FC = (props: any) => {
    const navigation = useNavigation()
    
    const handleBack = () => {
        navigation.goBack()
    }
    
    return(
        <View style={styles.container}>
            <View>
                <CCustomSearch height={45} placeholder="Tìm sản phẩm theo tên, barcode"/>
            </View>

            <View style={styles.headList}>
                <Text style={styles.textHeadList}>Tên sản phẩm</Text>
                <Text style={styles.textHeadList}>Số lượng quét</Text>
            </View>

            <View style={styles.listArea}>
                <CCustomList type={0} data={[]}/>
            </View>

            {/* Các nút Action */}
            <View style={styles.btnArea}>
                <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction, styles.btnBack]}>
                    <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
                </TouchableOpacity>
            </View>
           
        </View>
    )
}

export default SrcInventoryCheckList