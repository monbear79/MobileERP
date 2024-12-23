import { BackHandler, Button, Dimensions, Image, Keyboard, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react';
import styles from "./SrcInventoryCheckDetailStyles";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faList } from "@fortawesome/free-solid-svg-icons";
import { palette } from "@/theme/themes";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { useToast } from "@/shared/contexts/toast.context";
import MReponseModel from "@/shared/models/M-Reponse.model";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import { MInventoryModel } from "../shared/models/M-Inventory.model";
import { MInventoryLocationModel } from "../shared/models/M-InventoryLocation.model";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import MFunctionModuleModel, { MFunctionAPIModel } from "@/screens/Dashborad/shared/models/M-FunctionModule.model";
import useSound from "@/shared/services/hooks/useSound";

const SrcInventoryCheckDetail: React.FC = (props: any) => {
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
    const Toast = useToast()
    const [isLoading, setIsLoading] = React.useState(false)
    const token = zustandMMKVStorage.getItem('token');
    const [IMEI, setIMEI] = React.useState('')

    const [ivnLocate, setIvnLocate] = React.useState<MInventoryLocationModel>(new MInventoryLocationModel)
    const [inventory, setInventory] = React.useState<MInventoryModel>(new MInventoryModel)
    const [inventoryCallback, setInventoryCallback] = React.useState<MInventoryModel>()

    const [isDisableBtnSave, setIsDisableBtnSave] = React.useState(false)
    const [editableInputProduct, setEditableInputProduct] = React.useState(false)

    const [isFocusLocationCode, setIsfocusLocationCode] = React.useState(false)
    const [isFocusShelfPosition, setIsFocusShelfPosition] = React.useState(true)
    const [isFocusQuantity, setIsFocusQuantity] = React.useState(false)

    const [location, setLocation] = React.useState('')

    const [isFocusLocation, setIsFocusLocation] = React.useState(false)
    const [isFocusID, setIsFocusID] = React.useState(false)  

    const [dialogOf, setDialogOf] = React.useState('')

    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('')

    //api service
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.INVENTORY_CHECK_FUNCTION);
    const apiFunction = useApiFunction(functionCache);

    //API
    const APIGetInventoryLocation = apiFunction.GetInventoryLocation(location)
    const APIGetInventoryUpdate = apiFunction.GetInventoryUpdate(inventory)

    //sound
    const { handleSound } = useSound();

    const handleNavigationToListChecked = async () => {
        if (inventory.LocationID == 0) {
            // Lưu một lần cho tất cả các giá trị
            zustandMMKVStorage.setItem("IVNCheck", JSON.stringify({
                IME: JSON.parse(IMEI),
                LocationID: inventory.LocationID,
                // SessionID: inventory.SessionID,
            }));
        } else {
            // Lưu một lần cho tất cả các giá trị
            zustandMMKVStorage.setItem("IVNCheck", JSON.stringify({
                IME: JSON.parse(IMEI),
                LocationID: inventory.LocationID,
                // SessionID: inventory.SessionID,
            }));
        }
        zustandMMKVStorage.setItem("CallbackInventory", JSON.stringify(inventory))

        navigation.navigate(ENUM_SCREEN_NAME.INVENTORY_CHECK_LIST_SCREEN)

    }

    //#region API
    // const APIGetInventoryLocation = async (location: string) => {
    //     setIsFocusShelfPosition(false)
    //     setIsLoading(true)
    //     const urlAPI: string = await getLinkAPI("GetInventoryLocation")
    //     console.log(urlAPI)
    //     try {
    //         const response = await fetch(urlAPI, {
    //             method: 'POST',
    //             headers: {
    //                 'Content-Type': 'application/json',
    //                 'Authorization': `Bearer ${token}`,
    //             },
    //             body: JSON.stringify(
    //                 location
    //             ),
    //         });
    //         const jsonData: MReponseModel = await response.json();
    //         console.log(jsonData)
    //         if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
    //             Toast.showToast("Lấy dữ liệu thành công", ENumToastType.SUCCESS)
    //             setIvnLocate(jsonData.ObjectReturn)
    //             handleObjectInventoryChange('LocationCode', jsonData.ObjectReturn.LocationCode)
    //             handleObjectInventoryChange('LocationID', jsonData.ObjectReturn.LocationID)
    //             handleObjectInventoryChange('SessionID', jsonData.ObjectReturn.SessionID)
    //         } else {
    //             setMessageDialog(jsonData.ErrorString)
    //             setShowDialog(true)
    //             handleObjectInventoryLocationChange('LocationCode', null)
    //             handleObjectInventoryChange('LocationCode', null)
    //             // setIsFocusShelfPosition(true)
    //         }
    //         setIsLoading(false)
    //     } catch(error) {
    //         setMessageDialog(error)
    //         setShowDialog(true)
    //         setIsLoading(false)
    //     }
    // }

    // const APIGetInventoryUpdate = async (ivn: MInventoryModel) => {
    //     setIsLoading(true)
    //     // //Té
    //     const urlAPI: string = await getLinkAPI("GetInventoryUpdate")
    //     console.log(urlAPI)

    //     try {
    //         const response = await fetch(urlAPI, {
    //             method: 'POST',
    //             headers: {
    //                 'Content-Type': 'application/json',
    //                 'Authorization': `Bearer ${token}`,
    //             },
    //             body: JSON.stringify(
    //                 ivn
    //             ),
    //         });
    //         const jsonData: MReponseModel = await response.json();
    //         if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
    //             Toast.showToast("Cập nhật dữ liệu thành công", ENumToastType.SUCCESS)
    //             handleObjectInventoryChange("Barcode", null)
    //             handleObjectInventoryChange("Quantity", 1)
    //             // handleClearForm()
    //         } else {
    //             setMessageDialog(jsonData.ErrorString)
    //             setShowDialog(true)
    //         }
    //         setIsLoading(false)
    //     } catch(error) {
    //         setMessageDialog(error)
    //         setShowDialog(true)
    //         setIsLoading(false)
    //     }
    // }

    const handleBack = () => {
        zustandMMKVStorage.removeItem("CallbackInventory")
        navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN)
    }

    // Hàm để cập nhật giá trị của các trường trong order
    const handleObjectInventoryLocationChange = (field: string, value: string) => {
        setIvnLocate(prevOrder => ({
            ...prevOrder,
            [field]: value,
        }));
    };


    // Hàm để cập nhật giá trị của các trường trong order
    const handleObjectInventoryChange = (field: string, value: any) => {
        setInventory(prevOrder => ({
            ...prevOrder,
            [field]: value,
        }));
    };


    const handleGetLoctionCodeInfo = (data) => {
        setIsFocusLocation(false)
        setIsFocusShelfPosition(false)
        handleObjectInventoryChange('LocationID' , null)
        if (data) {
            handleObjectInventoryLocationChange('LocationID', data)
            // handleObjectInventoryChange('SessionID', data)
            setLocation(data)
            // APIGetInventoryLocation(data);
        } else {
            Toast.showToast('Vui lòng nhập Vị trí quầy', ENumToastType.WARNING)
            setIsFocusShelfPosition(true)
        }
    }

    const handleGetInventoryCodeInfo = (data) => {
        if (data) {
            handleObjectInventoryChange('Barcode', data)
            // APIGetInventoryLocation(data);
        } else {
            handleObjectInventoryChange('Barcode', data)
            Toast.showToast('Vui lòng nhập Mã kiểm kê', ENumToastType.WARNING)
        }
    }

    const handleGetQuantity = (quantity: number) => {
        handleObjectInventoryChange('Quantity', 1)
        if (!quantity) {
            Toast.showToast('Vui lòng nhập số lượng', ENumToastType.WARNING)
        } else if (quantity <= 0) {
            Toast.showToast('Số lượng phải lớn hơn 0', ENumToastType.WARNING)
        } else if (quantity > 10000) {
            Toast.showToast('Số lượng phải bé hơn 10.000', ENumToastType.WARNING)
        } else {
            handleObjectInventoryChange('Quantity', quantity)
        }
    }

    const handleUpdate = () => {
        APIGetInventoryUpdate.fetchData()
        // APIGetInventoryUpdate(inventory)
    }

    const handleClearForm = () => {
        setInventory(new MInventoryModel)
        setIvnLocate(new MInventoryLocationModel)
        if (!inventory?.Quantity) {
            handleObjectInventoryChange('Quantity', 1)
        }

    }

    const handleCloseDialog = () => {
        if(dialogOf == 'location'){
            setIsFocusLocation(true)
        }
        setDialogOf('')
        setShowDialog(false); // Đóng modal
    };

    React.useEffect(() => {
        if (functionCache) {
            const data = JSON.parse(functionCache.toString())
        }
        const fetchIMEI = async () => {
            const imei = await zustandMMKVStorage.getItem("IMEI")
            if (imei) {
                setIMEI(imei.toString())
                handleObjectInventoryChange('IME', JSON.parse(imei))
            }

            if (!inventory?.Quantity) {
                handleObjectInventoryChange('Quantity', 1)
            }
        }

        fetchIMEI()
    }, [])


    React.useEffect(() => {
        handleClearForm()
        const unsubscribe = navigation.addListener('focus', async () => {
            try {
                const productFromStorage = await zustandMMKVStorage.getItem('ItemInventory');
                if (productFromStorage) {
                    const parsedProduct: MInventoryModel = JSON.parse(productFromStorage);
                    setInventory(parsedProduct)
                    zustandMMKVStorage.removeItem('ItemInventory')
                } else {
                    const dataString = await zustandMMKVStorage.getItem('CallbackInventory')
                    if (dataString) {
                        const data = JSON.parse(dataString)
                        setInventory(data)
                        setInventoryCallback(data)
                    }
                }
            } catch (error) {
                console.error("Error fetching or parsing product data: ", error);
                setInventory(new MInventoryModel);
            }
        });

        return unsubscribe;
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
        if (location && !inventory.LocationID) {
            APIGetInventoryLocation.fetchData()
        }
    }, [location])

    React.useEffect(() => {
        if (APIGetInventoryLocation.error) {
            setMessageDialog(APIGetInventoryLocation.error)
            setShowDialog(true)
            return
        }

        if (APIGetInventoryUpdate.error) {
            setMessageDialog(APIGetInventoryUpdate.error)
            setShowDialog(true)
            return
        }

        if (APIGetInventoryLocation.data) {
            const jsonData = APIGetInventoryLocation.data
            if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
                Toast.showToast("Lấy dữ liệu thành công", ENumToastType.SUCCESS)
                setIvnLocate(jsonData.ObjectReturn)
                handleObjectInventoryChange('LocationCode', jsonData.ObjectReturn.LocationCode)
                handleObjectInventoryChange('LocationID', jsonData.ObjectReturn.LocationID)
                handleObjectInventoryChange('SessionID', jsonData.ObjectReturn.SessionID)
                handleSound('success')
            } else {
                setMessageDialog(jsonData.ErrorString)
                setShowDialog(true)
                setDialogOf('location')
                handleSound('error')
                // handleObjectInventoryLocationChange('LocationCode', null)
                // handleObjectInventoryChange('LocationCode', null)
            }
        }

       

    }, [APIGetInventoryLocation.data, APIGetInventoryLocation.error, APIGetInventoryUpdate.error])


    React.useEffect(() => {
        if (APIGetInventoryUpdate.data) {
            const jsonData = APIGetInventoryUpdate.data
            if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
                Toast.showToast("Cập nhật dữ liệu thành công", ENumToastType.SUCCESS)
                handleObjectInventoryChange("Barcode", null)
                handleObjectInventoryChange("Quantity", 1)
                // handleSound('success')
                // handleClearForm()
            } else {
                setMessageDialog(jsonData.ErrorString)
                setShowDialog(true)
                // handleSound('error')
            }
        }
    }, [APIGetInventoryUpdate.data])

    //#region  loading
    React.useEffect(() => {
        const loadingStates = [
            APIGetInventoryLocation.loading,
            APIGetInventoryUpdate.loading,
        ];

        setIsLoading(loadingStates.some(loading => loading));
    }, [APIGetInventoryLocation.loading, APIGetInventoryUpdate.loading]);




    return (
        <ScrollView>
            <CDialog visible={showDialog} onClose={handleCloseDialog} title={'Lỗi Server'} message={messageDialog} />
            <CLoading loading={isLoading} />
            <View style={styles.container}>
                <View >
                    <TouchableOpacity onPress={() => handleNavigationToListChecked()} style={styles.head}>
                        <FontAwesomeIcon size={15} color={palette.Light_Blue} icon={faList} />
                        <Text style={styles.textHead}>Danh sách sản phẩm đã quét</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.body}>
                    <View style={styles.area}>
                        <CCustomInput showSoftInputOnFocus={false} selectTextOnFocus={true} requestFocus={isFocusLocation}  isFocus={isFocusShelfPosition} value={inventory?.LocationCode} onBlurValue={(value) => handleGetLoctionCodeInfo(value)} height={40} label="Vị trí quầy kệ (F2)" showScanButton={true} />
                    </View>

                    <View style={styles.area}>
                        <CCustomInput showSoftInputOnFocus={false} requestFocus={isFocusID}  isFocus={isFocusLocationCode} value={inventory?.Barcode} onBlurValue={(value) => handleGetInventoryCodeInfo(value)} height={40} label="Nhập mã kiểm kê (F3)" showScanButton={true} />
                    </View>

                    <View style={styles.area}>
                        <CCustomInput  isNumber={true} isFocus={isFocusQuantity} keyboardType="numeric"  value={inventory?.Quantity.toString()} onBlurValue={(value) => handleGetQuantity(Number(value))} titleLockChecked='Khóa nhập số lượng' showLockChecked={true} height={40} label="Số lượng (F4)" showScanButton={false} />
                    </View>
                </View>

                {/* Các nút Action */}
                <View style={styles.btnArea}>
                    <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction, styles.btnClose]}>
                        <Text style={styles.textBtn}>ĐÓNG</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleUpdate()} style={[styles.btnAction, styles.btnUpdate, !isDisableBtnSave && inventory.LocationCode && inventory.Barcode && inventory.Quantity > 0 ? {} : { opacity: 0.8, pointerEvents: 'none' }]}>
                        <Text style={styles.textBtn}>CẬP NHẬT</Text>
                    </TouchableOpacity>

                </View>
            </View>
        </ScrollView>
    )
}

export default SrcInventoryCheckDetail