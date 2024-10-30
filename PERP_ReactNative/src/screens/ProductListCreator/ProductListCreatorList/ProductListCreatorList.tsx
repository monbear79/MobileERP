import { Button, Dimensions, FlatList, Image, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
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

const SrcProductListCreatorList: React.FC = (props: any) => {
  const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
  const [isLoading, setIsLoading] = React.useState(false)
  const [listProduct, setListProduct] = React.useState<MMobileProductModel[]>([])
  const [listProductFiler, setListProductFiler] = React.useState<MMobileProductModel[]>([])
  const [keySearch, setKeySearch] = React.useState('')
  const token = zustandMMKVStorage.getItem('token');
  const Toast = useToast()
  const [itemDelete, setItemDelete] = React.useState<MMobileProductModel>()
  const [isShowPopDelete, setIsShowPopDelete] = React.useState(false)

  const swipeListRef = React.useRef(null);

  const handleBack = () => {
    navigation.goBack()
    swipeListRef.current.closeAllOpenRows()
  }


  const APIGetListProductScanned = async (IME: string) => {
    setIsLoading(true)
    try {
      const response = await fetch('http://172.16.10.86:75/pos/onl/api/mob/GetListGetList', {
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
      if(jsonData.StatusCode == 0 && jsonData.ErrorString)
      setListProduct(jsonData.ObjectReturn)
      setListProductFiler(jsonData.ObjectReturn)
      setIsLoading(false)
    } catch {
      setIsLoading(false)
    }
  }

  const APIGetListDelete = async (product: MMobileProductModel) => {
    setIsLoading(true)
    try {
      const response = await fetch('http://172.16.10.86:75/pos/onl/api/mob/GetListDelete', {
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
        APIGetListProductScanned('358240051111110')
      } else {
        Toast.showToast(jsonData.ErrorString, ENumToastType.WARNING)
      }
      setIsLoading(false)
    } catch {
      setIsLoading(false)
    }
  }

  const filterProducts = (query: string) => {
    if (!query) {
      APIGetListProductScanned('358240051111110')
      setListProductFiler(listProduct);
      return;
    }

    // Filter products based on the query
    const filteredProducts = listProduct.filter(product => {
      const lowerCaseQuery = query.toLowerCase();
      const productNameMatches = product.ProductName?.toLowerCase().includes(lowerCaseQuery);
      const barcodeMatches = product.Barcode?.toLowerCase().includes(lowerCaseQuery);
      return productNameMatches || barcodeMatches;
    });

    // Update the filtered list state
    setListProductFiler(filteredProducts);
  };

  const handleGetKeySearch = (data: string) => {
    filterProducts(data)
  }

  const handleEditProduct = (item: MMobileProductModel) => {
    zustandMMKVStorage.setItem('ItemProductListCreator', JSON.stringify(item));
    navigation.navigate(ENUM_SCREEN_NAME.PRODUCT_LIST_CREATOR_DETAIL_SCREEN)
    swipeListRef.current.closeAllOpenRows()
  };

  const hanldeChoseItemDelete = async (item: MMobileProductModel) => {
    if (item) {
      await setItemDelete(item)
      setIsShowPopDelete(true)
    }
  }

  const hanldeCancelDelete = () => {
    setItemDelete(null)
    setIsShowPopDelete(false)
  }

  const handleDeleteProduct = (item: MMobileProductModel) => {
    if (item) {
      APIGetListDelete(item)
      setItemDelete(null)
      setIsShowPopDelete(false)
    }
    // Logic xóa item
    // setData(prevData => prevData.filter(item => item.key !== key));
  };

  React.useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      APIGetListProductScanned('358240051111110');
    });
    return unsubscribe
  }, [navigation]);

  React.useEffect(() => {
    APIGetListProductScanned('358240051111110')
  }, [])


  return (
    <View style={styles.container}>
      <CLoading loading={isLoading} />
      <Modal
        animationType="fade"
        transparent={true}
        visible={isShowPopDelete}
      // onRequestClose={onClose}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Bạn chắc chắn muốn xóa</Text>
            <Text numberOfLines={10} style={styles.modalText}>
              Dữ liệu  <Text style={styles.notBold}>{itemDelete?.Barcode}</Text> bị xóa sẽ <Text style={styles.notBold}>KHÔNG THỂ</Text> phục hồi lại
            </Text>
            <View style={styles.btnPopArea}>
              <TouchableOpacity
                style={[styles.button, styles.btnCancel]}
                onPress={() => hanldeCancelDelete()}
              >
                <FontAwesomeIcon icon={faCancel} color={palette.DarkGreen} />
                <Text style={[styles.buttonText, styles.btnTextCancel]}>HỦY</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.btnDelete]}
                onPress={() => handleDeleteProduct(itemDelete)}
              >
                <FontAwesomeIcon icon={faTrash} color="white" />
                <Text style={styles.buttonText}>ĐỒNG Ý</Text>

              </TouchableOpacity>
            </View>

          </View>
        </View>
      </Modal>
      <View>
        <CCustomSearch onBlurValue={handleGetKeySearch} height={45} placeholder="Tìm sản phẩm theo tên, barcode" />
      </View>

      <View style={styles.headList}>
        <Text style={styles.textHeadList}>Tên sản phẩm</Text>
        <Text style={styles.textHeadList}>Số lượng quét</Text>
      </View>

      <View style={styles.listArea}>
        <SwipeListView
          ref={swipeListRef}
          removeClippedSubviews={true}
          data={listProductFiler}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) =>
            <View style={styles.itemContainer}>
              <View style={styles.itemRow1}>
                <View style={styles.itemBlockCode}>
                  <Text style={styles.textItem}>{item.Barcode}</Text>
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
                onPress={() => handleEditProduct(data.item)}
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
        />
      </View>

      {/* Các nút Action */}
      <View style={styles.btnArea}>
        <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction]}>
          <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
        </TouchableOpacity>

        {/* <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction]}>
                    <Text numberOfLines={1} style={styles.textBtn}>IN TEM</Text>
                </TouchableOpacity> */}
      </View>

    </View>
  )
}
export default SrcProductListCreatorList