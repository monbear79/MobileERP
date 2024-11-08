import { BackHandler, Button, Dimensions, FlatList, Image, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react'
import CCustomSearch from "@/shared/components/C-CustomSearch/CCustomSearch"
import { NavigationProp, useNavigation } from "@react-navigation/native"
import styles from "./ProductListCreatorListStyles"
import { zustandMMKVStorage } from "@/shared/utils/storage"
import MReponseModel from "@/shared/models/M-Reponse.model"
import { MMobileProductModel } from "../shared/models/M-MobileProduct.model"
import CLoading from "@/shared/components/C-Loading/C-Loading"
import { SwipeListView } from 'react-native-swipe-list-view';
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome"
import { faCancel, faPencil, faTrash } from "@fortawesome/free-solid-svg-icons"
import { palette } from "@/theme/themes"
import { useToast } from "@/shared/contexts/toast.context"
import { ENumToastType } from "@/shared/enum/toast-type.enum"
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum"
import CDialog from "@/shared/components/C-Dialog/C-Dialog"
import CCustomSwipeList from "@/shared/components/C-CustomSwipeList/CCustomSwipeList"
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum"
import MFunctionModuleModel from "@/screens/Dashborad/shared/models/M-FunctionModule.model"

const SrcProductListCreatorList: React.FC = (props: any) => {
  const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
  const [isLoading, setIsLoading] = React.useState(false)
  const [listProduct, setListProduct] = React.useState<MMobileProductModel[]>([])
  const token = zustandMMKVStorage.getItem('token');
  const Toast = useToast()
  const [IMEI, setIMEI] = React.useState('')

  //Dialog
  const [showDialog, setShowDialog] = React.useState(false)
  const [messageDialog, setMessageDialog] = React.useState('')

  const handleBack = () => {
    navigation.goBack()
  }

  
  const [listAPIFunction, setListAPI] = React.useState(new MFunctionModuleModel())
  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.PRODUCT_LIST_CREATOR_FUNCTION);
  const getLinkAPI = async(nameAPI: string) => {
      const API = await listAPIFunction.ListAPI.find(item => item.Variable == nameAPI)
      return API.API
  }

  const APIGetListProductScanned = async (IME: string) => {
    setIsLoading(true)
    const urlAPI: string = await getLinkAPI("GetListGetList")
    console.log(urlAPI)
    try {
      const response = await fetch(urlAPI, {
        method: 'POST', // Phương thức là POST
        headers: {
          'Content-Type': 'application/json', // Định dạng dữ liệu gửi
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          IME: IME
        }),
      });
      const jsonData: MReponseModel = await response.json();
      if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
        setListProduct(jsonData.ObjectReturn)
      }else{
        setMessageDialog(jsonData.ErrorString)
        setShowDialog(true)
      }

      setIsLoading(false)
    } catch (error) {
      setMessageDialog(error)
      setShowDialog(true)
      setIsLoading(false)
    }
  }

  const APIGetListDelete = async (product: MMobileProductModel) => {
    setIsLoading(true)
    const urlAPI: string = await getLinkAPI("GetListDelete")
  
    try {
      const response = await fetch(urlAPI, {
        method: 'POST', // Phương thức là POST
        headers: {
          'Content-Type': 'application/json', // Định dạng dữ liệu gửi
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(
          product
        ),
      });
      const jsonData: MReponseModel = await response.json();
      if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
        Toast.showToast("Xóa thành công!", ENumToastType.SUCCESS)
        APIGetListProductScanned(IMEI)
      } else {
        setMessageDialog(jsonData.ErrorString)
        setShowDialog(true)
      }
      setIsLoading(false)
    } catch(error) {
      setShowDialog(true)
      setMessageDialog(error)
      setIsLoading(false)
    }
  }

  const handleEditProduct = (item: MMobileProductModel) => {
    zustandMMKVStorage.setItem('ItemProductListCreator', JSON.stringify(item));
    navigation.navigate(ENUM_SCREEN_NAME.PRODUCT_LIST_CREATOR_DETAIL_SCREEN)
    // swipeListRef.current.closeAllOpenRows()
  };

  const handleDeleteProduct = (item: MMobileProductModel) => {
    if (item) {
      APIGetListDelete(item)
    }
  };

  const handleCloseDialog = () => {
    setShowDialog(false); // Đóng modal
  };

  React.useEffect(() => {
    if(listAPIFunction.ActivityID){
      const imei = zustandMMKVStorage.getItem("IMEI")
      if (imei) {
        setIMEI(imei.toString())
        APIGetListProductScanned(imei.toString())
      }
    }


  }, [listAPIFunction])


  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (IMEI) {
        APIGetListProductScanned(IMEI);
      }

    });
    return unsubscribe
  }, [navigation]);

  React.useEffect(() => {
    const backAction = () => {
      handleBack()
      return true; // Ngăn chặn hành vi mặc định
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);

  
  React.useEffect(() => {
    if(functionCache){
        const data = JSON.parse(functionCache.toString()) 
        setListAPI(data)
    }
}, [])


  return (
    <View style={styles.container}>
      <CDialog visible={showDialog} onClose={handleCloseDialog} title={'Lỗi Server'} message={messageDialog} />
      <CLoading loading={isLoading} />
      <CCustomSwipeList callBackUpdate={(value) => handleEditProduct(value)} callBackDelete={(value) => handleDeleteProduct(value)} data={listProduct} callBackReloadData={() => APIGetListProductScanned(IMEI)} />
      <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction]}>
        <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
      </TouchableOpacity>
    </View>

  )
}
export default SrcProductListCreatorList