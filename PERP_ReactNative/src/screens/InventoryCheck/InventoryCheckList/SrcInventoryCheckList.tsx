import { BackHandler, Button, Dimensions, Image, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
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
import CDialog from "@/shared/components/C-Dialog/C-Dialog";


const SrcInventoryCheckList: React.FC = (props: any, { route }) => {
    // const navigation = useNavigation()
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
    const [isLoading, setIsLoading] = React.useState(false)
    const [listInventory, setListInventory] = React.useState<MInventoryModel[]>([])
    const [listInventoryFiler, setListInventoryFiler] = React.useState<MInventoryModel[]>([])
    const token = zustandMMKVStorage.getItem('token');
    const Toast = useToast()
    const [LocationID, setLocationID] = React.useState('')
    const [IMEI, setIMEI] = React.useState('')

    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('')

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
            const dataReturn: MInventoryModel[] = jsonData.ObjectReturn
            if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
                setListInventory(dataReturn)
                setListInventoryFiler(dataReturn)
            } else {
                setShowDialog(true)
                setMessageDialog(jsonData.ErrorString)
            }
            setIsLoading(false)
        } catch(error) {
            setShowDialog(true)
            setMessageDialog(error)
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
                setShowDialog(true)
                setMessageDialog(jsonData.ErrorString)
            }
            setIsLoading(false)
        } catch (error) {
            setShowDialog(true)
            setMessageDialog(error)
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

    const handleCloseDialog = () => {
        setShowDialog(false); // Đóng modal
    };

    const handleEditProduct = (item: MInventoryModel) => {
        zustandMMKVStorage.setItem('ItemInventory', JSON.stringify(item));
        // navigation.dispatch(StackActions.replace(ENUM_SCREEN_NAME.INVENTORY_CHECK_DETAIL_SCREEN))
        navigation.navigate(ENUM_SCREEN_NAME.INVENTORY_CHECK_DETAIL_SCREEN)
    };


    const handleDeleteProduct = (item: MInventoryModel) => {
        if (item) {
            APIGetInventoryDelete(item)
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

    
    React.useEffect(() => {
        const backAction = () => {
            handleBack()
            return true;
        };

        const backHandler = BackHandler.addEventListener(
            "hardwareBackPress",
            backAction
        );

        return () => backHandler.remove();
    }, []);


    return (
        <View style={styles.container}>
            <CDialog visible={showDialog} onClose={handleCloseDialog} title={'Lỗi Server'} message={messageDialog} />
            <CLoading loading={isLoading}/>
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