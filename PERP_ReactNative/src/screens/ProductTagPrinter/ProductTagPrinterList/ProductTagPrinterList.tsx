import { Button, Dimensions, FlatList, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react'
import styles from "./ProductTagPrinterListStyles"
import CCustomSearch from "@/shared/components/C-CustomSearch/CCustomSearch"
import { CCustomList } from "@/shared/components/C-CustomList/CCustomList"
import { useNavigation } from "@react-navigation/native"

const SrcProductTagPrinterList: React.FC = (props: any) => {
    const navigation = useNavigation()
    
    const handleBack = () => {
        navigation.goBack()
    }

    const productData = [
        {
          codeBarcode: '123456789012',
          productName: 'Sữa tươi Vinamilk 1L',
          quantity: 50,
          labelType: 'Loại A'
        },
        {
          codeBarcode: '987654321098',
          productName: 'Bánh mì Sandwich',
          quantity: 100,
          labelType: 'Loại B'
        },
        {
          codeBarcode: '456789123456',
          productName: 'Nước suối Lavie 500ml',
          quantity: 200,
          labelType: 'Loại A'
        },
        {
          codeBarcode: '789123456789',
          productName: 'Cà phê Trung Nguyên 250g',
          quantity: 75,
          labelType: 'Loại C'
        },
        {
          codeBarcode: '321654987321',
          productName: 'Trà xanh không độ 500ml',
          quantity: 150,
          labelType: 'Loại B'
        },
        {
            codeBarcode: '123456789012',
            productName: 'Sữa tươi Vinamilk 1L',
            quantity: 50,
            labelType: 'Loại A'
          },
          {
            codeBarcode: '987654321098',
            productName: 'Bánh mì Sandwich',
            quantity: 100,
            labelType: 'Loại B'
          },
          {
            codeBarcode: '456789123456',
            productName: 'Nước suối Lavie 500ml',
            quantity: 200,
            labelType: 'Loại A'
          },
          {
            codeBarcode: '789123456789',
            productName: 'Cà phê Trung Nguyên 250g',
            quantity: 75,
            labelType: 'Loại C'
          },
          {
            codeBarcode: '321654987321',
            productName: 'Trà xanh không độ 500ml',
            quantity: 150,
            labelType: 'Loại B'
          },
      ];
      
    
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
               <FlatList
                    data={productData}
                    keyExtractor={(item, index) => index.toString()}
                     renderItem={({ item }) =>
                        <View style={styles.itemContainer}>
                            <View style={styles.itemRow1}>
                                <View style={styles.itemBlockCode}>
                                    <Text style={styles.textItem}>{item.codeBarcode}</Text>
                                    <Text style={styles.textItem}>|</Text>
                                    <Text style={styles.textItem}>{item.labelType}</Text>
                                </View>
                                <View>
                                    <Text style={styles.textQuanlity}>{item.quantity}</Text>
                                </View>
                            </View>
                            <View style={styles.itemRow2}>
                                <Text style={styles.textItem}>{item.productName}</Text>
                            </View>
                        </View>
                    }
               />
            </View>

            {/* Các nút Action */}
            <View style={styles.btnArea}>
                <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction]}>
                    <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction]}>
                    <Text numberOfLines={1} style={styles.textBtn}>IN TEM</Text>
                </TouchableOpacity>
            </View>
           
        </View>
    )
}
export default SrcProductTagPrinterList