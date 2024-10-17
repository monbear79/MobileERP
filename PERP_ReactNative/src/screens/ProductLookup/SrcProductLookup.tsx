import { Button, FlatList, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react';
import styles from "./SrcProductLookupStyle";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faQrcode } from "@fortawesome/free-solid-svg-icons";
import CheckBox from '@react-native-community/checkbox';
import { palette } from "@/theme/themes";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { useNavigation } from "@react-navigation/native";
import { DTOWareHouse } from "./shared/models/DTOWareHouse";
import { DTOProductInfo } from "./shared/models/DTOProductInfo";


const SrcProductLookup: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  
  //#region Variable
  const [toggleCheckBox, setToggleCheckBox] = React.useState(false)
  // const navigation = useNavigation()
  const [dataWareHouse, setDataWareHouse] = React.useState<DTOWareHouse[]>([])
  const [barcode, setBarcode] = React.useState()
  const [product, setProduct] = React.useState<DTOProductInfo>()

  if(route){
    console.log(route.params.dataFunction.ListAPI)
  }

  const token = 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjZCN0FDQzUyMDMwNUJGREI0RjcyNTJEQUVCMjE3N0NDMDkxRkFBRTEiLCJ0eXAiOiJKV1QiLCJ4NXQiOiJhM3JNVWdNRnY5dFBjbExhNnlGM3pBa2ZxdUUifQ.eyJuYmYiOjE3MjkwNTQ3NjAsImV4cCI6MTcyOTA1ODM2MCwiaXNzIjoiaHR0cDovL2xvY2FsaG9zdCIsImF1ZCI6WyJodHRwOi8vbG9jYWxob3N0L3Jlc291cmNlcyIsImFkbWluYXBpIl0sImNsaWVudF9pZCI6ImFkbWluIiwic3ViIjoiYmJkMjNiN2EtZDEwNi00Y2E3LTkyYzQtNzNiY2RiNmRhMzZiIiwiYXV0aF90aW1lIjoxNzI5MDU0NzU5LCJpZHAiOiJsb2NhbCIsInByb2ZpbGUiOiI5OCIsIm5hbWUiOiJDYW8gVHLGsOG7nW5nIFF14buRYyIsInNjb3BlIjpbImFkbWluYXBpIiwib2ZmbGluZV9hY2Nlc3MiXSwiYW1yIjpbInBhc3N3b3JkIl19.ZBaOC4vg_91IqmNbFrokMWTeF99PKVwMTSpy9SCt_XHBreRpfiL5IvzMgbsrs-5f66-pDejrSzGhdmWPRusM9ldz2s7fXDljNkKSpbX1RlqKJnrmUvcQHITuu_VViESiYt4PPzGti15cv7G8ih4TU1qi2_pT6dUsGMXCUPodrcBRESKt1pekiC5MUI7G2-BuPftPaJRF_n_v8lfyWM25n9VbSQ6WNEWDQI17LHCW1P6JAfQ-9RB71YLSlJZ8Zb1388kPhQ02GyBbwx5oj0MRK0DEJ0XHFVtH1OBaCzAH2-276AqzVrfZgDzhv_L0uJtS21F9r83SGATkzuoBW5lY7Q'; 

  //#region API
  const APIGetProductInf = async (barcode: string) => {
    try {
      if(!barcode){
        return
      }
      const response = await fetch('http://172.16.10.86:71/conf/api/coadmin/GetProductInf', {
        method: 'POST', // Phương thức là POST
        headers: {
          'Content-Type': 'application/json', // Định dạng dữ liệu gửi
          'Authorization': `Bearer ${token}`,
        },
        body: barcode
      });
      const jsonData:DTOProductInfo = await response.json();
      setProduct(jsonData)
      console.log(product);

    } catch (error) {
      console.log(error.message);
    } 
  };
  
  const APIGetAllWareHouse = async () => {
    try {
      const response = await fetch('http://172.16.10.86:71/conf/api/coadmin/GetAllWarehouse', {
        method: 'POST', // Phương thức là POST
        headers: {
          'Content-Type': 'application/json', // Định dạng dữ liệu gửi
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
        }),
      });
      const jsonData:DTOWareHouse[] = await response.json();
      setDataWareHouse(jsonData)
    } catch (error) {
      console.log(error.message);
    } 
  };

  const APIGetStockAllWarehouse = async () => {
    try {
      const response = await fetch('http://172.16.10.86:71/conf/api/coadmin/GetStockAllWarehouse', {
        method: 'POST', // Phương thức là POST
        headers: {
          'Content-Type': 'application/json', // Định dạng dữ liệu gửi
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
        }),
      });
      const jsonData = await response.json();
      console.log(jsonData);
    } catch (error) {
      console.log(error.message);
    } 
  };
  
  //#region Function Logic
  const checkNameProduct = (name) => {
    if (!name) {
      return { name: 'Tên sản phẩm', haveProduct: false }
    } else {
      return { name: name, haveProduct: true }
    }
  }
  const handleBack = () => {
    navigation.goBack()
  }

  const handleValueChange = (id, newValue) => {
    const updatedData = dataWareHouse.map(item => {
      if (item.Code === id) {
        return { ...item, checked: newValue };
      }
      return item;
    });
    setDataWareHouse(updatedData);
  };

  const handleGetBarcode = (data) => {
    setBarcode(data)
  }

  // const handleValueChange = (id: string, newValue: boolean) => {
  //   setDataWareHouse(prevData =>
  //     prevData.map(item =>
  //       item.WHCode === id ? { ...item, checked: newValue } : item
  //     )
  //   );
  // };

  const log = (data) => {
    console.log(data);
  }
  

  //#region Hook Effect
  React.useEffect(() => {
    APIGetAllWareHouse()
    // APIGetStockAllWarehouse()
    APIGetProductInf(barcode)
    console.log(product);
  },[barcode])

  //#region Render UI
  return (
    <ScrollView>
      <View style={styles.container}>
        {/* Barcode */}
        <View style={[styles.area, styles.area1]} >
            <View style={styles.barcodeArea}>
              <CCustomInput onBlurValue={handleGetBarcode} label="Barcode" showScanButton={true} />
              <View style={styles.area}>
          <Text style={checkNameProduct(product?.VNName).haveProduct ? styles.nameProduct : styles.noName}>{checkNameProduct(product?.VNName).name}</Text>
        </View>
            </View>
          
            <View>
              <Image 
                resizeMode="contain" 
                source={{ uri: 'https://nupet.vn/wp-content/uploads/2023/10/hinh-nen-ngo-nghinh-anh-meo-cute-nupet-8.jpg' }} 
                style={styles.imageProduct} 
                />
            </View>
        </View >

       

        <View style={styles.area}>
          <Text style={styles.title}>Xuất xứ</Text>
          <Text style={styles.textInfo}>{product?.Origin}</Text>
        </View>

        <View style={styles.area}>
          <Text style={styles.title}>Giá bán</Text>
          <Text style={[styles.price]}>{product?.UnitPrice}đ</Text>
          <Text style={[styles.price, styles.priceRed]}> đ</Text>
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
              data={dataWareHouse}
              numColumns={1}
              keyExtractor={(item, index) => index.toString()}
              showsVerticalScrollIndicator={false}
              scrollEnabled={false}
              renderItem={({ item }) =>
                <TouchableOpacity onPress={() => handleValueChange(item.Code, !item.checked)} >
                  <View style={styles.itemWareHouse}>
                    <View style={styles.infoWareHouse}>
                      <View style={styles.checkboxWareHouse}>
                        <CheckBox
                          tintColors={{ true: palette.DarkGreen, false: palette.DarkGreen }}
                          disabled={false}
                          value={item.checked}
                          onValueChange={(newValue) => handleValueChange(item.Code, newValue)}
                        />
                      </View>
                      <Text style={styles.nameWareHouse}>{item.WHName}</Text>
                    </View>

                    <View style={styles.quantityProduct}>
                      <Text style={styles.textQuantity}>0</Text>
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
