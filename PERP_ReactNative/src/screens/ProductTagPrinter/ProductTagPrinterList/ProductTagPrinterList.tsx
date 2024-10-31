import { Button, Dimensions, FlatList, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react'
import styles from "./ProductTagPrinterListStyles"
import CCustomSearch from "@/shared/components/C-CustomSearch/CCustomSearch"
import { useNavigation } from "@react-navigation/native"
import { Dropdown } from "react-native-element-dropdown"
import { palette } from "@/theme/themes"
import { useApiService } from "@/shared/services/api-service"
import MMobileProduct from "../shared/models/M-MobileProduct.model"
import { SwipeListView } from "react-native-swipe-list-view"
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome"
import { faCancel, faPencil, faTrash } from "@fortawesome/free-solid-svg-icons"
import CLoading from "@/shared/components/C-Loading/C-Loading"
import Validator from "@/shared/utils/dataValidate"
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum"
import { useToast } from "@/shared/contexts/toast.context"
import { ENumToastType } from "@/shared/enum/toast-type.enum"
import { zustandMMKVStorage } from "@/shared/utils/storage"
import useApiFunction from "@/shared/services/hooks/useApiFunction"
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum"
import MReponseModel from "@/shared/models/M-Reponse.model"

const SrcProductTagPrinterList: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {

  const dataDropdown = [{ label: 'IN TEM', value: '1' },{ label: 'TEM L4', value: '2' },];

  const [listProduct, setListProduct] = React.useState<MMobileProduct[]>([])
  const [filteredProducts, setFilteredProducts] = React.useState<MMobileProduct[]>([])
  const [loading, setLoading] = React.useState(false)
  const [product, setProduct] = React.useState(new MMobileProduct())
  const {showToast} = useToast();
  //service
  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.PRODUCT_TAG_PRINTER_FUNCTION);
  const apiFunction = useApiFunction(functionCache);
  //api
  const APIGetPrintGetList = apiFunction.GetPrintGetList({});
  const APIGetPrintDelete = apiFunction.GetPrintDelete(product);
  
  const isFirstRender = React.useRef(true);

  React.useEffect(() => {
    if (isFirstRender.current) {
      APIGetPrintGetList.fetchData();
      isFirstRender.current = false;
    }
  
    if (product && Validator.hasValue(product.ProductID)) {
      APIGetPrintDelete.fetchData();
    }
  }, [product]);

  React.useEffect(() => {
    if(APIGetPrintGetList.loading || APIGetPrintDelete.loading){
      setLoading(true)
    }else{
      setLoading(false)
    }
  },[APIGetPrintGetList.loading,APIGetPrintDelete.loading])

  React.useEffect(() => {
    if(APIGetPrintGetList.data){
      const data:MReponseModel = APIGetPrintGetList.data
      if(data.ObjectReturn){
        setListProduct(data.ObjectReturn)
        setFilteredProducts(data.ObjectReturn)
      }else{
        showToast(`Đã xảy ra lỗi khi lấy danh sách sản phẩm: ${data.ErrorString}`,ENumToastType.ERROR)
      }
    }
  },[APIGetPrintGetList.data])

  React.useEffect(() => {
    if(APIGetPrintDelete.data && APIGetPrintDelete.data.ObjectReturn == 0){
      showToast("Xóa thành công tem sản phẩm",ENumToastType.SUCCESS)
      APIGetPrintGetList.fetchData();
    }
  },[APIGetPrintDelete.data])


  const filterProducts = async (query) => {
    setLoading(true)
    try {
      if (!query.trim()) {
        setFilteredProducts(listProduct);
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 500));

      const lowerCaseQuery = query.toLowerCase().trim();
      const filtered = listProduct.filter(product => 
        product.ProductName?.toLowerCase().includes(lowerCaseQuery) ||
        product.Barcode?.toLowerCase().includes(lowerCaseQuery)
      );

      setFilteredProducts(filtered);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigation.goBack()
  }

  const handleEdit = (data:MMobileProduct) => {
    navigation.navigate(ENUM_SCREEN_NAME.PRODUCT_TAG_PRINTER_DETAIL_SCREEN,{data})
  }
  const hanldeChoseItemDelete = (data: MMobileProduct) => {
        setProduct(data)
  }


  
  return (
    <View style={styles.container}>
      <CLoading loading={loading}/>
      <View>
        <CCustomSearch onBlurValue={filterProducts} height={45} placeholder="Tìm sản phẩm theo tên, barcode" />
      </View>

      <View style={styles.headList}>
        <Text style={styles.textHeadList}>Tên sản phẩm</Text>
        <Text style={styles.textHeadList}>SL quét</Text>
      </View>

      <View style={styles.listArea}>
        {filteredProducts && filteredProducts.length > 0 ? 

        <SwipeListView
          removeClippedSubviews={true}
          data={filteredProducts}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) =>
            <View style={styles.itemContainer}>
              <View style={styles.itemRow1}>
                <View style={styles.itemBlockCode}>
                  <Text style={styles.textItem}>{item.Barcode} | {item.LabelName}</Text>
                </View>
                <View>
                  <Text style={styles.textQuanlity}>{item.Quantity}</Text>
                </View>
              </View>
              <View style={styles.itemRow2}>
                <Text numberOfLines={1} style={styles.textItem}>{item.ProductName}</Text>
              </View>
            </View>
          }

          renderHiddenItem={(data, rowMap) => (
            <View style={styles.hiddenItem}>
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => handleEdit(data.item)}
              >
                <FontAwesomeIcon icon={faPencil} size={25} color={palette.White} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => hanldeChoseItemDelete(data.item)}
              >
                <FontAwesomeIcon icon={faTrash} size={25} color={palette.White} />
              </TouchableOpacity>
            </View>
          )}
          // leftOpenValue={75}
          rightOpenValue={-100}
          disableRightSwipe
          previewOpenValue={0}
          previewOpenDelay={0}
        /> :
         <Text style={{alignItems:'center',justifyContent:"center"}}>Không tìm thấy sản phẩm nào...</Text>
         }
      </View>

      {/* Các nút Action */}
      <View style={styles.btnArea}>
        <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction]}>
          <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
        </TouchableOpacity>

        <Dropdown
          style={styles.dropdown}
          data={dataDropdown}
          value={dataDropdown[0]}
          labelField="label"
          valueField="value"
          iconColor="white"
          iconStyle={{transform: [{rotate: '180deg'}],
          position: 'absolute',
          left:'50%',
          right:'50%',
          marginLeft:40
        }}
          itemTextStyle={{ fontWeight: 'bold', color: palette.White,textAlign:'center'}}
          itemContainerStyle={{backgroundColor: palette.DarkGreen}}
          activeColor={palette.DarkGreen}
          containerStyle={{ backgroundColor: palette.DarkGreen}}
          selectedTextStyle={{ backgroundColor: palette.DarkGreen, color: 'white', fontWeight: 'bold',textAlign:'center'}}
          onChange={item => {
            // setValue(item.value);
            // setIsFocus(false);
          }}
        />
        {/* <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction]}>
                    <Text numberOfLines={1} style={styles.textBtn}>IN TEM</Text>
                </TouchableOpacity> */}
      </View>

    </View>
  )
}
export default SrcProductTagPrinterList