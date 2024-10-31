import { Button, Dimensions, Image, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react';
import CCustomSearch from "@/shared/components/C-CustomSearch/CCustomSearch";
import styles from "./SrcInventoryCheckListStyles";
import { NavigationProp, StackActions, useNavigation } from "@react-navigation/native";
import CCustomList from "@/shared/components/C-CustomList/CCustomList";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { useToast } from "@/shared/contexts/toast.context";
import MReponseModel from "@/shared/models/M-Reponse.model";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import { MInventoryModel } from "../shared/models/M-Inventory.model";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faCancel, faPencil, faTrash } from "@fortawesome/free-solid-svg-icons";
import { palette } from "@/theme/themes";
import { SwipeListView } from "react-native-swipe-list-view";
import CCustomSwipeList from "@/shared/components/C-CustomSwipeList/CCustomSwipeList";


const SrcInventoryCheckList: React.FC = (props: any, { route }) => {
    // const navigation = useNavigation()
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
    const [isLoading, setIsLoading] = React.useState(false)
    const [listInventory, setListInventory] = React.useState<MInventoryModel[]>([])
    const [listInventoryFiler, setListInventoryFiler] = React.useState<MInventoryModel[]>([])
    const [keySearch, setKeySearch] = React.useState('')
    const token = zustandMMKVStorage.getItem('token');
    const Toast = useToast()
    const [itemDelete, setItemDelete] = React.useState<MInventoryModel>()
    const [isShowPopDelete, setIsShowPopDelete] = React.useState(false)
    const [LocationID, setLocationID] = React.useState('')
    const [IMEI, setIMEI] = React.useState('')

    const inventoryList: MInventoryModel[] = [
        {
            LocationID: 1,
            Quantity: 50,
            Code: 1001,
            ProductID: 2001,
            SessionID: 3001,
            IME: "IME001",
            Barcode: "4984909601758",
            LocationCode: "LOC01",
            ProductName: "Product A"
        },
        {
            LocationID: 2,
            Quantity: 30,
            Code: 1002,
            ProductID: 2002,
            SessionID: 3002,
            IME: "IME002",
            Barcode: "4984909601758",
            LocationCode: "LOC02",
            ProductName: "Product B"
        },
        {
            LocationID: 3,
            Quantity: 100,
            Code: 1003,
            ProductID: 2003,
            SessionID: 3003,
            IME: "IME003",
            Barcode: "4984909601758",
            LocationCode: "LOC03",
            ProductName: "Product C"
        }
    ];

    //#region API
    const APIGetInventoryGetList = async (IME: string, LocationID: string) => {
        setIsLoading(true)
        try {
            const response = await fetch('http://172.16.10.86:75/pos/onl/api/mob/GetInventoryGetList', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    IME: IME,
                    LocationID: LocationID
                }),
            });
            const jsonData: MReponseModel = await response.json();
            console.log(jsonData)
            const dataReturn: MInventoryModel[] = jsonData.ObjectReturn
            if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
                setListInventory(inventoryList)
                setListInventoryFiler(dataReturn)
            } else {
                Toast.showToast(jsonData.ErrorString, ENumToastType.WARNING)
            }
            setIsLoading(false)
        } catch {
            setIsLoading(false)
        }
    }

    const APIGetInventoryDelete = async (ivn: MInventoryModel) => {
        setIsLoading(true)
        try {
            const response = await fetch('http://172.16.10.86:75/pos/onl/api/mob/GetListDelete', {
                method: 'POST', // Phương thức là POST
                headers: {
                    'Content-Type': 'application/json', // Định dạng dữ liệu gửi
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(
                    ivn
                ),
            });
            const jsonData: MReponseModel = await response.json();
            if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
                Toast.showToast("Xóa thành công!", ENumToastType.SUCCESS)
            } else {
                Toast.showToast(jsonData.ErrorString, ENumToastType.WARNING)
            }
            setIsLoading(false)
        } catch {
            setIsLoading(false)
        }
    }


    const handleBack = () => {
        navigation.goBack()
    }

    const filterProducts = (query: string) => {
        if (!query) {
            APIGetInventoryGetList(IMEI, LocationID)
            setListInventoryFiler(listInventory);
            return;
        }

        // Filter products based on the query
        const filteredInventory = listInventory.filter(inventory => {
            const lowerCaseQuery = query.toLowerCase();
            const productNameMatches = inventory.ProductName?.toLowerCase().includes(lowerCaseQuery);
            const barcodeMatches = inventory.Barcode?.toLowerCase().includes(lowerCaseQuery);
            return productNameMatches || barcodeMatches;
        });

        // Update the filtered list state
        setListInventoryFiler(filteredInventory);
    };

    const handleGetKeySearch = (data: string) => {
        filterProducts(data)
    }

    const handleEditProduct = (item: MInventoryModel) => {
        zustandMMKVStorage.setItem('ItemInventory', JSON.stringify(item));
        // navigation.dispatch(StackActions.replace(ENUM_SCREEN_NAME.INVENTORY_CHECK_DETAIL_SCREEN))
        navigation.navigate(ENUM_SCREEN_NAME.INVENTORY_CHECK_DETAIL_SCREEN)
    };

    const hanldeChoseItemDelete = async (item: MInventoryModel) => {
        if (item) {
            await setItemDelete(item)
            setIsShowPopDelete(true)
        }
    }

    const hanldeCancelDelete = () => {
        setItemDelete(null)
        setIsShowPopDelete(false)
    }

    const handleDeleteProduct = (item: MInventoryModel) => {
        if (item) {
            APIGetInventoryDelete(item)
            setItemDelete(null)
            setIsShowPopDelete(false)
        }
        // Logic xóa item
        // setData(prevData => prevData.filter(item => item.key !== key));
    };

    React.useEffect(() => {
        setLocationID('')
        const unsubscribe = navigation.addListener('focus', async () => {

            const id = await zustandMMKVStorage.getItem('LocationID')
            if (id) {
                setLocationID(id.toString())
            }
            APIGetInventoryGetList(IMEI, id);
        });
        return unsubscribe
    }, [navigation]);

    React.useEffect(() => {
        const imei = zustandMMKVStorage.getItem("IMEI")
        if (imei) {
            setIMEI(imei.toString())
        }
    }, [])

    return (
        // <View style={styles.container}>
        //     <CLoading loading={isLoading} />
        //     <Modal
        //         animationType="fade"
        //         transparent={true}
        //         visible={isShowPopDelete}
        //     // onRequestClose={onClose}
        //     >
        //         <View style={styles.centeredView}>
        //             <View style={styles.modalView}>
        //                 <Text style={styles.modalTitle}>Bạn chắc chắn muốn xóa</Text>
        //                 <Text numberOfLines={10} style={styles.modalText}>
        //                     Dữ liệu <Text style={styles.notBold}>{itemDelete?.Barcode}</Text> bị xóa sẽ <Text style={styles.notBold}>KHÔNG THỂ</Text> phục hồi lại
        //                 </Text>
        //                 <View style={styles.btnPopArea}>
        //                     <TouchableOpacity
        //                         style={[styles.button, styles.btnCancel]}
        //                         onPress={() => hanldeCancelDelete()}
        //                     >
        //                         <FontAwesomeIcon icon={faCancel} color={palette.DarkGreen} />
        //                         <Text style={[styles.buttonText, styles.btnTextCancel]}>HỦY</Text>
        //                     </TouchableOpacity>
        //                     <TouchableOpacity
        //                         style={[styles.button, styles.btnDelete]}
        //                         onPress={() => handleDeleteProduct(itemDelete)}
        //                     >
        //                         <FontAwesomeIcon icon={faTrash} color="white" />
        //                         <Text style={styles.buttonText}>ĐỒNG Ý</Text>

        //                     </TouchableOpacity>
        //                 </View>

        //             </View>
        //         </View>
        //     </Modal>
        //     <View>
        //         <CCustomSearch onBlurValue={handleGetKeySearch} height={45} placeholder="Tìm sản phẩm theo tên, barcode" />
        //     </View>

        //     <View style={styles.headList}>
        //         <Text style={styles.textHeadList}>Tên sản phẩm</Text>
        //         <Text style={styles.textHeadList}>Số lượng quét</Text>
        //     </View>

        //     <View style={styles.listArea}>
        //         <SwipeListView
        //             ref={swipeListRef}
        //             removeClippedSubviews={true}
        //             data={listInventoryFiler}
        //             keyExtractor={(item, index) => index.toString()}
        //             renderItem={({ item }) =>
        //                 <View style={styles.itemContainer}>
        //                     <View style={styles.itemRow1}>
        //                         <View style={styles.itemBlockCode}>
        //                             <Text style={styles.textItem}>{item.Barcode}</Text>
        //                         </View>
        //                         <View>
        //                             <Text style={styles.textQuanlity}>{item.Quantity}</Text>
        //                         </View>
        //                     </View>
        //                     <View style={styles.itemRow2}>
        //                         <Text numberOfLines={1} style={styles.textItem}>{item.ProductName}</Text>
        //                     </View>
        //                 </View>
        //             }

        //             renderHiddenItem={(data, rowMap) => (
        //                 <View style={styles.hiddenItem}>
        //                     <TouchableOpacity
        //                         style={styles.editButton}
        //                         onPress={() => handleEditProduct(data.item)}
        //                     >
        //                         <FontAwesomeIcon icon={faPencil} size={25} color={palette.White} />
        //                     </TouchableOpacity>
        //                     <TouchableOpacity
        //                         style={styles.deleteButton}
        //                         onPress={() => hanldeChoseItemDelete(data.item)}
        //                     >
        //                         <FontAwesomeIcon icon={faTrash} size={25} color={palette.White} />
        //                     </TouchableOpacity>
        //                 </View>
        //             )}
        //             // leftOpenValue={75}
        //             rightOpenValue={-100}
        //             disableRightSwipe
        //             previewOpenValue={0}
        //             previewOpenDelay={0}
        //         />
        //     </View>

        //     {/* Các nút Action */}
        //     <View style={styles.btnArea}>
        //         <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction]}>
        //             <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
        //         </TouchableOpacity>
        //     </View>
        // </View>
        <View style={styles.container}>
            <CCustomSwipeList callBackUpdate={(value) => handleEditProduct(value)} callBackDelete={(value) => handleDeleteProduct(value)} callBackReloadData={() => APIGetInventoryGetList} data={listInventory} />
            <View style={styles.btnArea}>
                <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction]}>
                    <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}

export default SrcInventoryCheckList