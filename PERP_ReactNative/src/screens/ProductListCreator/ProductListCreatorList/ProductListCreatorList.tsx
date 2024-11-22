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
import useApiFunction from "@/shared/services/hooks/useApiFunction"
import { MIMEModel } from "../shared/models/M-IME.model"
import useSound from "@/shared/services/hooks/useSound"

const SrcProductListCreatorList: React.FC = (props: any) => {
  const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
  const [isLoading, setIsLoading] = React.useState(false)
  const [listProduct, setListProduct] = React.useState<MMobileProductModel[]>([])
  const token = zustandMMKVStorage.getItem('token');
  const Toast = useToast()
  const [IMEI, setIMEI] = React.useState<MIMEModel>(new MIMEModel())
  const [productDelete, setProductDelete] = React.useState<MMobileProductModel>(new MMobileProductModel())

  //Dialog
  const [showDialog, setShowDialog] = React.useState(false)
  const [messageDialog, setMessageDialog] = React.useState('')

  //api service
  const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.PRODUCT_LIST_CREATOR_FUNCTION);
  const apiFunction = useApiFunction(functionCache);

  //API
  const APIGetListProductScanned = apiFunction.GetListGetList(IMEI);
  const APIGetListDelete = apiFunction.GetListDelete(productDelete)

  //REQUEST API
  const [reqDelete, setReqDelete] = React.useState(false)
  const [isFetched, setIsFetched] = React.useState(false);

  const handleBack = () => {
    navigation.goBack()
  }

  //sound
  const { handleSound } = useSound();

  const [listAPIFunction, setListAPI] = React.useState(new MFunctionModuleModel())


  // const APIGetListProductScanned = async (IME: string) => {
  //   setIsLoading(true)
  //   const urlAPI: string = await getLinkAPI("GetListGetList")
  //   console.log(urlAPI)
  //   try {
  //     const response = await fetch(urlAPI, {
  //       method: 'POST', // Phương thức là POST
  //       headers: {
  //         'Content-Type': 'application/json', // Định dạng dữ liệu gửi
  //         'Authorization': `Bearer ${token}`,
  //       },
  //       body: JSON.stringify({
  //         IME: IME
  //       }),
  //     });
  //     const jsonData: MReponseModel = await response.json();
  //     if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
  //       setListProduct(jsonData.ObjectReturn)
  //     }else{
  //       setMessageDialog(jsonData.ErrorString)
  //       setShowDialog(true)
  //     }

  //     setIsLoading(false)
  //   } catch (error) {
  //     setMessageDialog(error)
  //     setShowDialog(true)
  //     setIsLoading(false)
  //   }
  // }

  // const APIGetListDelete = async (product: MMobileProductModel) => {
  //   setIsLoading(true)
  //   const urlAPI: string = await getLinkAPI("GetListDelete")

  //   try {
  //     const response = await fetch(urlAPI, {
  //       method: 'POST', // Phương thức là POST
  //       headers: {
  //         'Content-Type': 'application/json', // Định dạng dữ liệu gửi
  //         'Authorization': `Bearer ${token}`,
  //       },
  //       body: JSON.stringify(
  //         product
  //       ),
  //     });
  //     const jsonData: MReponseModel = await response.json();
  //     if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
  //       Toast.showToast("Xóa thành công!", ENumToastType.SUCCESS)
  //       APIGetListProductScanned(IMEI)
  //     } else {
  //       setMessageDialog(jsonData.ErrorString)
  //       setShowDialog(true)
  //     }
  //     setIsLoading(false)
  //   } catch(error) {
  //     setShowDialog(true)
  //     setMessageDialog(error)
  //     setIsLoading(false)
  //   }
  // }

  const handleEditProduct = (item: MMobileProductModel) => {
    zustandMMKVStorage.setItem('ItemProductListCreator', JSON.stringify(item));
    navigation.navigate(ENUM_SCREEN_NAME.PRODUCT_LIST_CREATOR_DETAIL_SCREEN)
    // swipeListRef.current.closeAllOpenRows()
  };

  const handleDeleteProduct = (item: MMobileProductModel) => {
    if (item) {
      setProductDelete(item)
      setReqDelete(true)
    }
  };

  const handleCloseDialog = () => {
    setShowDialog(false); // Đóng modal
  };

  const FetchList = () => {
    APIGetListProductScanned.fetchData()
  }

  // Hàm để cập nhật giá trị của các trường trong product
  const handleChangeIme = (field, value) => {
    setIMEI(prevProduct => ({
      ...prevProduct,
      [field]: value,
    }));
  };

  React.useEffect(() => {
    if (listAPIFunction.ActivityID) {
      const imei = zustandMMKVStorage.getItem("IMEI")
      if (imei) {
        handleChangeIme("IME", JSON.parse(imei.toString()))
      }
    }
  }, [listAPIFunction])

  React.useEffect(() => {
    if (IMEI) {
      APIGetListProductScanned.fetchData()
    }
  }, [IMEI])

  // React.useEffect(() => {
  //   if (reqGetlist) {
  //     APIGetListProductScanned.fetchData()
  //     setReqGetList(false)
  //   }
  // }, [reqGetlist])

  React.useEffect(() => {
    if (reqDelete && productDelete) {
      APIGetListDelete.fetchData()
      setReqDelete(false)
    }
  }, [reqDelete, productDelete])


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
    if (functionCache) {
      const data = JSON.parse(functionCache.toString())
      setListAPI(data)
    }
  }, [])


  React.useEffect(() => {
    if (APIGetListDelete.error) {
      setMessageDialog(APIGetListDelete.error);
      setShowDialog(true);
      return;
    }

    if (APIGetListProductScanned.error) {
      setMessageDialog(APIGetListProductScanned.error);
      setShowDialog(true);
      return;
    }

    if (APIGetListProductScanned.data) {
      const jsonData: MReponseModel = APIGetListProductScanned.data;
      if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
        setListProduct(jsonData.ObjectReturn);
      } else {
        setMessageDialog(jsonData.ErrorString);
        setShowDialog(true);
      }
    }

    if (APIGetListDelete.data && !isFetched) {
      const jsonData: MReponseModel = APIGetListDelete.data;
      if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
        Toast.showToast("Xóa thành công!", ENumToastType.SUCCESS);
        setIsFetched(true);  // Đặt cờ để tránh gọi lại liên tục
        // handleSound('success')
        APIGetListProductScanned.fetchData();
      } else {
        setMessageDialog(jsonData.ErrorString);
        setShowDialog(true);
        // handleSound('error')
      }
    }
  }, [
    APIGetListDelete.data,
    APIGetListProductScanned.data,
    APIGetListDelete.error,
    APIGetListProductScanned.error,
    isFetched
  ]);

  // Đặt lại isFetched về false khi cần thiết
  React.useEffect(() => {
    if (!APIGetListDelete.data) {
      setIsFetched(false);
    }
  }, [APIGetListDelete.data]);

  //#region  loading
  React.useEffect(() => {
    const loadingStates = [
      APIGetListDelete.loading,
      APIGetListProductScanned.loading,
    ];

    setIsLoading(loadingStates.some(loading => loading));
  }, [APIGetListProductScanned.loading, APIGetListDelete.loading]);


  return (
    <View style={styles.container}>
      <CDialog visible={showDialog} onClose={handleCloseDialog} title={'Lỗi Server'} message={messageDialog} />
      <CLoading loading={isLoading} />
      <CCustomSwipeList callBackUpdate={(value) => handleEditProduct(value)} callBackDelete={(value) => handleDeleteProduct(value)} data={listProduct} callBackReloadData={() => FetchList()} />
      <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction]}>
        <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
      </TouchableOpacity>
    </View>

  )
}
export default SrcProductListCreatorList