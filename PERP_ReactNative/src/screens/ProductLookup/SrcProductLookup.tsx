import { Button, FlatList, Image, ScrollView, Text, TextInput, ToastAndroid, TouchableOpacity, View } from "react-native"
import * as React from 'react';
import styles from "./SrcProductLookupStyle";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faQrcode } from "@fortawesome/free-solid-svg-icons";
import CheckBox from '@react-native-community/checkbox';
import { palette } from "@/theme/themes";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { useNavigation } from "@react-navigation/native";
import { MWareHouseModel } from "./shared/models/M-WareHouse.model";
import { MProductInfoModel } from "./shared/models/M-ProductInfo.model";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { MWareHouseStockModel } from "./shared/models/M-WareHouseStock.model";
import MReponseModel from "@/shared/models/M-Reponse.model";
import useApiHook from "@/shared/services/axios-service";
import { API_METHOD_ENUM } from "@/shared/enum/api-method.enum";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import CToast from "@/shared/components/C-Toast/C-CustomToast/C-CustomToast";
import { useToast } from "@/shared/contexts/toast.context";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import { useApiService } from "@/shared/services/api-service";


const SrcProductLookup: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {

  //#region Variable
  const {showToast} = useToast();
  // const navigation = useNavigation()
  const [listWarehouseStock, setListWarehouseStock] = React.useState<MWareHouseStockModel[]>([])
  const [currentWarehouseIDChange, setCurrentWarehouseIDChange] = React.useState()
  const [currentWarehouseChange, setCurrentWarehouseChange] = React.useState<MWareHouseStockModel>()
  const [barcode, setBarcode] = React.useState('')
  const [product, setProduct] = React.useState<MProductInfoModel>()
  const [listIDWareHouse, setListIDWareHouse] = React.useState([])

  //Loading
  const token = zustandMMKVStorage.getItem('token');
  const [loading, setLoading] = React.useState(false)

  //Dialog
  const [showDialog, setShowDialog] = React.useState(false)
  const [messageDialog, setMessageDialog] = React.useState('')

  const apiService = useApiService();
  const apis = apiService.function(route.params.dataFunction.ListAPI);
  


  //#region API
  const APIGetProductInf = async (barcode: string) => {
    try {
      setLoading(true)
      if (!barcode?.trim()) {
        setLoading(false)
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
      const jsonData: MProductInfoModel = await response.json();

      if(!jsonData.Barcode){
        resetAllStockToZero()
        showToast('Không tìm thấy sản phẩm', ENumToastType.WARNING);
      }
      setProduct(jsonData)
      setLoading(false)
    } catch (error) {
      setLoading(false)
      console.log(error.message);
    }
  };

  const APIGetAllWareHouse = async () => {
    try {
      setLoading(true)
      const response = await fetch('http://172.16.10.86:71/conf/api/coadmin/GetAllWarehouse', {
        method: 'POST', // Phương thức là POST
        headers: {
          'Content-Type': 'application/json', // Định dạng dữ liệu gửi
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
        }),
      });
      const jsonData: MWareHouseModel[] = await response.json();
      handleSetListWarehouseStock(jsonData)
      setLoading(false)
    } catch (error) {
      console.log(error.message);
      setLoading(false)
    }
  };


  const APIGetStockAllWarehouse = async (barcode) => {
    try {
      setLoading(true)
      if (!barcode?.trim() || listIDWareHouse.length == 0) {
        //optional
        resetAllStockToZero()
        setLoading(false)
        return
      }
      const response = await fetch('http://172.16.10.86:71/conf/api/coadmin/GetStockAllWarehouse', {
        method: 'POST', // Phương thức là POST
        headers: {
          'Content-Type': 'application/json', // Định dạng dữ liệu gửi
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          Barcode: barcode,
          ListOfWH: listIDWareHouse
        })
      });
      const jsonData = await response.json();
      if (!jsonData.Message) {
        handleSeStockWareHouse(jsonData)
      } else {
        setShowDialog(true)
        setMessageDialog(jsonData.Message)
        handleValueChange(currentWarehouseChange, false)
      }
      setLoading(false)
    } catch (error) {
      console.log(error.message);
      setLoading(false)
    }
  };

  //#region Function Logic

  const handleShowToast = (type) => {
   
    
    // // Tự động ẩn toast sau 3 giây
    // setTimeout(() => {
    //   showToast({ visible: false });
    // }, 3000);
  };

  /**
   * Hàm kiểm tra tên và thay đổi UI
   * @param name 
   * @returns 
   */
  const checkNameProduct = (name) => {
    if (!name) {
      return { name: 'Tên sản phẩm', haveProduct: false }
    } else {
      return { name: name, haveProduct: true }
    }
  }

  /**
   * Hàm goback navigation
   */
  const handleBack = () => {
    navigation.goBack()
  }

  /**
   * Hàm bắt sự kiện khi checkbox thay đổi
   * @param code 
   * @param newValue 
   */
  const handleValueChange = (warehosue, newValue) => {
    setCurrentWarehouseChange(warehosue)
    const updatedData = listWarehouseStock.map(item => {
      if (item.Code === warehosue.Code) {
        return { ...item, Checked: newValue };
      }
      return item;
    });
    // handleSetCurrentWarehouse(warehosue)
    setListWarehouseStock(updatedData);
    handleSelectedWareHouse(warehosue.Code)

  };

  /**
   * Hàm get barcode ở component
   * @param data 
   */
  const handleGetBarcode = (data) => {
    setBarcode(data)
  }

  /**
   * Hàm add giá trị vào danh sách warehosue stock
   * @param data 
   */
  const handleSetListWarehouseStock = (data) => {
    const dataMap = data.map(item => ({
      Code: item.Code,
      Stock: 0,
      WHName: item.WHName,
      ShortName: item.ShortName,
      Checked: false
    }))
    setListWarehouseStock(dataMap)
  }

  /**
   * Hàm thêm các thêm các warehouse vừa select
   * @param ID 
   */
  const handleSelectedWareHouse = (ID) => {
    const index = listIDWareHouse.findIndex((item) => item == ID);
    if (index === -1) {
      setListIDWareHouse([...listIDWareHouse, ID]);
      setCurrentWarehouseIDChange(ID)
    } else {
      setListIDWareHouse(listIDWareHouse.filter((item) => item !== ID));
    }
  };

  const handleSeStockWareHouse = (stockData: any[]) => {
    // Tạo một bản sao của listWarehouseStock để không làm thay đổi mảng gốc
    const updatedWareHouse = [...listWarehouseStock];

    // Duyệt qua từng item trong stockData
    stockData.forEach((stockItem) => {
      const index = updatedWareHouse.findIndex(item => item.Code == stockItem.Warehouse);

      // Nếu tìm thấy item tương ứng trong updatedWareHouse
      if (index !== -1) {
        // Cập nhật giá trị Stock mới
        updatedWareHouse[index] = {
          ...updatedWareHouse[index], // Giữ lại các thuộc tính khác
          Stock: stockItem.Stock // Cập nhật giá trị Stock mới từ stockItem
        };
      }
    });
    // Cập nhật lại state hoặc giá trị dataWareHouse
    setListWarehouseStock(updatedWareHouse);
  };

  const resetAllStockToZero = () => {
    // Tạo một bản sao của listWarehouseStock và set Stock của tất cả các item về 0
    const updatedWareHouse = listWarehouseStock.map(item => ({
      ...item, // Giữ lại các thuộc tính khác của item
      Stock: 0 // Set giá trị Stock về 0
    }));

    // Cập nhật listWarehouseStock với giá trị mới
    setListWarehouseStock(updatedWareHouse);
  };


  const log = (data) => {
    console.log(listWarehouseStock)
  }

  const handleCloseDialog = () => {
    setShowDialog(false); // Đóng modal
  };


  //#region Hook Effect
  React.useEffect(() => {
    setLoading(true)
    APIGetAllWareHouse()

  }, [1])

  React.useEffect(() => {
    setLoading(true)
    APIGetProductInf(barcode)
  }, [barcode])

  React.useEffect(() => {
    if(product?.Barcode){
      setLoading(true)
      APIGetStockAllWarehouse(barcode)
    }

  }, [currentWarehouseIDChange, product])

  //#region Render UI
  return (
    <View>
      <CLoading loading={loading} />
      <CDialog visible={showDialog} onClose={handleCloseDialog} title={'Lỗi API'} message={messageDialog} />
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
                source={{ uri: product?.ImageSetting }}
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
            <Text style={[styles.price]}>
              {product?.BasePrice ? `${product.BasePrice}đ` : '0đ'}
            </Text>
            {product?.BasePrice && product?.UnitPrice && product.BasePrice - product.UnitPrice !== 0 && (
              <Text style={[styles.price, styles.priceRed]}>
                {product.BasePrice} - {product.UnitPrice} = {product.BasePrice - product.UnitPrice}đ
              </Text>
            )}
            <Text style={[styles.price, styles.priceGreen]}>
              {product?.UnitPrice ? `${product.UnitPrice}đ` : '0đ'}
            </Text>
          </View>


          <View style={styles.area}>
            <View style={styles.headList}>
              <Text style={styles.title}>Kho</Text>
              <Text style={styles.title}>Số lượng tồn</Text>
            </View>

            <View style={styles.bodyList}>
              <FlatList
                style={styles.listWareHouse}
                data={listWarehouseStock}
                numColumns={1}
                keyExtractor={(item, index) => index.toString()}
                showsVerticalScrollIndicator={false}
                scrollEnabled={false}
                renderItem={({ item }) =>
                  <TouchableOpacity onPress={() => handleValueChange(item, !item.Checked)} >
                    <View style={styles.itemWareHouse}>
                      <View style={styles.infoWareHouse}>
                        <View style={styles.checkboxWareHouse}>
                          <CheckBox
                            tintColors={{ true: palette.DarkGreen, false: palette.DarkGreen }}
                            disabled={false}
                            value={item.Checked}
                            onValueChange={(newValue) => handleValueChange(item, newValue)}
                          />
                        </View>
                        <Text style={styles.nameWareHouse}>{item.WHName}</Text>
                      </View>

                      <View style={styles.quantityProduct}>
                        <Text style={styles.textQuantity}>{item.Stock}</Text>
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
    </View>

  )
}

export default SrcProductLookup
