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
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import { MInventoryGetListModel } from "../shared/models/M-InventoryGetList.model";
import useSound from "@/shared/services/hooks/useSound";


const SrcInventoryCheckList: React.FC = (props: any, { route }) => {
    // const navigation = useNavigation()
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
    const [isLoading, setIsLoading] = React.useState(false)
    const [listInventory, setListInventory] = React.useState<MInventoryModel[]>([])
    const [listInventoryFiler, setListInventoryFiler] = React.useState<MInventoryModel[]>([])
    const token = zustandMMKVStorage.getItem('token');
    const Toast = useToast()
    const [LocationID, setLocationID] = React.useState('')
    const [SessionID, setSessionID] = React.useState('')
    const [IMEI, setIMEI] = React.useState('')

    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('')

    const [invInfo, setIvnInfo] = React.useState<MInventoryGetListModel>()
    const [itemDelete,setItemDelete]= React.useState<MInventoryModel>()

    const [requestDelete, setRequestDelete] = React.useState(false)

    //api service
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.INVENTORY_CHECK_FUNCTION);
    const apiFunction = useApiFunction(functionCache);

    const APIGetInventoryGetList = apiFunction.GetInventoryGetList(invInfo);
    const APIGetInventoryDelete = apiFunction.GetInventoryDelete(itemDelete)

    //sound
    const { handleSound } = useSound();

    const handleBack = () => {
        navigation.goBack()
    }

    const filterProducts = (query: string) => {
        if (!query) {
            // APIGetInventoryGetList(IMEI, LocationID)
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


    const handleDeleteProduct = async(item: MInventoryModel) => {
        setItemDelete(item)
    };


      // Hàm để cập nhật giá trị của các trường trong order
      const handleObjectInventoryChange = (field: string, value: string) => {
        setIvnInfo(prevOrder => ({
            ...prevOrder,
            [field]: value,
        }));
    };



    React.useEffect(() => {
        setIvnInfo(new MInventoryGetListModel)
        const unsubscribe = navigation.addListener('focus', async () => {
            const dataString = await zustandMMKVStorage.getItem('IVNCheck')

            if(zustandMMKVStorage){
                const data = JSON.parse(dataString)
                setIvnInfo(data)
            }
        });
        return unsubscribe
    }, [navigation]);

    React.useEffect(() => {
        if(invInfo?.IME){
            APIGetInventoryGetList.fetchData()
        }
 
    }, [invInfo])

        React.useEffect(() => {
        const fetchData = async() => {
            if(itemDelete){
                await APIGetInventoryDelete.fetchData()
                setRequestDelete(true)
            }
       }
       fetchData()
    }, [itemDelete]);

    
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

    React.useEffect(() => {
        if(APIGetInventoryGetList.data){
            const jsonData = APIGetInventoryGetList.data
            if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
                setListInventory(jsonData.ObjectReturn)
                setListInventoryFiler(jsonData.ObjectReturn)
            } else {
                setShowDialog(true)
                setMessageDialog(jsonData.ErrorString)
            }
            setIsLoading(false)
        }

        if(requestDelete){
                const jsonData = APIGetInventoryDelete.data
                if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
                    Toast.showToast("Xóa thành công", ENumToastType.SUCCESS)
                    APIGetInventoryGetList.fetchData()
                    // handleSound('success')
                } else {
                    setShowDialog(true)
                    setMessageDialog(jsonData.ErrorString)
                    // handleSound('error')
                }
                setRequestDelete(false)
        }
    }, [APIGetInventoryGetList.data, requestDelete]);

    React.useEffect(() => {
        if(APIGetInventoryGetList.error){
            setShowDialog(true)
            setMessageDialog(APIGetInventoryGetList.error)
        }

        if(APIGetInventoryDelete.error){
            setShowDialog(true)
            setMessageDialog(APIGetInventoryDelete.error)
        }
    }, [APIGetInventoryGetList.error, APIGetInventoryDelete.error]);


    //#region  loading
    React.useEffect(() => {
        const loadingStates = [
            APIGetInventoryGetList.loading,
            APIGetInventoryDelete.loading,
        ];

        setIsLoading(loadingStates.some(loading => loading));
    }, [APIGetInventoryGetList.loading, APIGetInventoryDelete.loading]);

    return (
        <View style={styles.container}>
            <CDialog visible={showDialog} onClose={handleCloseDialog} title={'Lỗi Server'} message={messageDialog} />
            <CLoading loading={isLoading}/>
            <CCustomSwipeList callBackUpdate={(value) => handleEditProduct(value)} callBackDelete={(value) => handleDeleteProduct(value)} callBackReloadData={() => APIGetInventoryGetList} data={listInventory} />
            <View style={styles.btnArea}>
                <TouchableOpacity onPress={() =>  handleBack()} style={[styles.btnAction]}>
                    <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}

export default SrcInventoryCheckList