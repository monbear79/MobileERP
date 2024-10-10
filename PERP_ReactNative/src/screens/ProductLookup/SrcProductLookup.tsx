import { Button, FlatList, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react';
import styles from "./SrcProductLookupStyle";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faQrcode } from "@fortawesome/free-solid-svg-icons";
import CheckBox from '@react-native-community/checkbox';
import { palette } from "@/theme/themes";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomeInput";
import { useNavigation } from "@react-navigation/native";


const SrcProductLookup: React.FC = (props: any) => {
  const [data, setData] = React.useState(
    [
      { id: 1, label: 'Việt Hạ Chí', value: '1', checked: true },
      { id: 2, label: 'Nông Lâm', value: '2', checked: false },
      { id: 3, label: 'Văn Lang', value: '3', checked: false },
      { id: 4, label: 'Việt Hạ Chí', value: '1', checked: false },
      { id: 5, label: 'Nông Lâm', value: '2', checked: false },
      { id: 6, label: 'Văn Lang', value: '3', checked: false },
      { id: 7, label: 'Việt Hạ Chí', value: '1', checked: false },
      { id: 8, label: 'Nông Lâm', value: '2', checked: false },
      { id: 9, label: 'Văn Lang', value: '3', checked: false },
      { id: 10, label: 'Việt Hạ Chí', value: '1', checked: false },
      { id: 11, label: 'Nông Lâm', value: '2', checked: false },
      { id: 12, label: 'Văn Lang', value: '3', checked: false },
    ]
  )
  const [toggleCheckBox, setToggleCheckBox] = React.useState(false)
  const navigation = useNavigation()

  const checkNameProduct = (name) => {
    if (name == '') {
      return { name: 'Tên sản phẩm', haveProduct: false }
    } else {
      return { name: name, haveProduct: true }
    }
  }
  const handleBack = () => {
    navigation.goBack()
  }

  const handleValueChange = (id, newValue) => {
    const updatedData = data.map(item => {
      if (item.id === id) {
        return { ...item, checked: newValue };
      }
      return item;
    });
    setData(updatedData);
  };

  return (
    <ScrollView>
      <View style={styles.container}>
        {/* Barcode */}
        <View style={styles.area} >
          {/* <Text style={styles.title}>BarCode</Text>
          <View style={styles.orderArea}>
            <TextInput style={styles.inputOrder} />
            <TouchableOpacity style={styles.iconOrderArea}>
              <FontAwesomeIcon
                icon={faQrcode}
                size={30}
                color="white"
              />
            </TouchableOpacity>
          </View> */}
          <CCustomInput label="Barcode" showScanButton={true} />
        </View >

        <View style={styles.area}>
          <Text style={checkNameProduct('dsf').haveProduct ? styles.nameProduct : styles.noName}>{checkNameProduct('kahskdjfhahldfshahdslhfasdhlkfhlahdjfhajkdshflahskdlfhaslkhflk').name}</Text>
        </View>

        <View style={styles.area}>
          <Text style={styles.title}>Xuất xứ</Text>
          <Text style={styles.textInfo}>Nhật bản</Text>
        </View>

        <View style={styles.area}>
          <Text style={styles.title}>Giá bán</Text>
          <Text style={[styles.price]}>0 đ</Text>
          <Text style={[styles.price, styles.priceRed]}>0 đ</Text>
          <Text style={[styles.price, styles.priceGreen]}>0 đ</Text>
        </View>

        <View style={styles.area}>
          <View style={styles.headList}>
            <Text style={styles.title}>Kho</Text>
            <Text style={styles.title}>Số lượng tồn</Text>
          </View>

          <View style={styles.bodyList}>
            <FlatList
              style={styles.listWareHouse}
              data={data}
              numColumns={1}
              keyExtractor={(item, index) => index.toString()}
              showsVerticalScrollIndicator={false}
              scrollEnabled={false}
              renderItem={({ item }) =>
                <TouchableOpacity onPress={() => handleValueChange(item.id, !item.checked)} >
                  <View style={styles.itemWareHouse}>
                    <View style={styles.infoWareHouse}>
                      <View style={styles.checkboxWareHouse}>
                        <CheckBox
                          tintColors={{ true: palette.DarkGreen, false: palette.DarkGreen }}
                          disabled={false}
                          value={item.checked}
                          onValueChange={(newValue) => handleValueChange(item.id, newValue)}
                        />
                      </View>
                      <Text style={styles.nameWareHouse}>{item.label}</Text>
                    </View>

                    <View style={styles.quantityProduct}>
                      <Text style={styles.textQuantity}>{item.value}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              }
            />
          </View>
        </View>

        <View style={styles.btnArea}>
          <TouchableOpacity onPress={() => handleBack()} style={[styles.btnBack, styles.btnAction]}>
            <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>


  )
}

export default SrcProductLookup
