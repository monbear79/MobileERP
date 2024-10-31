import { Button, Dimensions, Image, Keyboard, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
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
import KeyEvent from 'react-native-keyevent';

const SrcInventoryCheckDetail: React.FC = (props: any) => {
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
    const Toast = useToast()
    const [isLoading, setIsLoading] = React.useState(false)
    const token = zustandMMKVStorage.getItem('token');

    const [ivnLocate, setIvnLocate] = React.useState<MInventoryLocationModel>()
    const [inventory, setInventory] = React.useState<MInventoryModel>()

    const [isDisableBtnSave, setIsDisableBtnSave] = React.useState(true)
    const [editableInputProduct, setEditableInputProduct] = React.useState(false)

    const [isFocusLocationCode, setIsfocusLocationCode] = React.useState(false)
    const [isFocusShelfPosition, setIsFocusShelfPosition] = React.useState(false)
    const [isFocusQuantity, setIsFocusQuantity] = React.useState(false)


    const inputRefs = {
        locationCodeRef: React.useRef<TextInput>(null),
        shelfPositionRef: React.useRef<TextInput>(null),
        quantityRef: React.useRef<TextInput>(null),
    };

    
    const handleNavigationToListChecked = () => {
        navigation.navigate(ENUM_SCREEN_NAME.INVENTORY_CHECK_LIST_SCREEN)
    }

    //#region API
    const APIGetInventoryLocation = async (location: string) => {

        setIsLoading(true)
        try {
            const response = await fetch('http://172.16.10.86:75/pos/onl/api/mob/GetInventoryLocation', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(
                    location
                ),
            });
            const jsonData: MReponseModel = await response.json();
            if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
                console.log(jsonData)
            } else {
                Toast.showToast(jsonData.ErrorString, ENumToastType.WARNING)
                handleObjectInventoryLocationChange('LocationCode', '')
            }
            setIsLoading(false)
        } catch {
            setIsLoading(false)
        }
    }

    const APIGetInventoryUpdate = async (ivn: MInventoryModel) => {
        setIsLoading(true)
        try {
            const response = await fetch('http://172.16.10.86:75/pos/onl/api/mob/GetInventoryUpdate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(
                    ivn
                ),
            });
            const jsonData: MReponseModel = await response.json();
            if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {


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

    // Hàm để cập nhật giá trị của các trường trong order
    const handleObjectInventoryLocationChange = (field:string, value: string) => {
        setIvnLocate(prevOrder => ({
            ...prevOrder,
            [field]: value,
        }));
    };

    
    // Hàm để cập nhật giá trị của các trường trong order
    const handleObjectInventoryChange = (field:string, value: any) => {
        setInventory(prevOrder => ({
            ...prevOrder,
            [field]: value,
        }));
    };


    const handleGetLoctionCodeInfo = (data) => {
        if(data){
            handleObjectInventoryLocationChange('LocationCode', data)
            APIGetInventoryLocation(data);
        }else{
            Toast.showToast('Vui lòng nhập Vị trí quầy', ENumToastType.WARNING)
        }
    }

    const handleGetQuantity = (quantity :number) => {
        handleObjectInventoryChange('Quantity', 1)
        if(!quantity){
            Toast.showToast('Vui lòng nhập số lượng', ENumToastType.WARNING) 
        }else if(quantity <= 0){
            Toast.showToast('Số lượng phải lớn hơn 0', ENumToastType.WARNING) 
        }else if(quantity > 10000){
            Toast.showToast('Số lượng phải bé hơn 10.000', ENumToastType.WARNING) 
        }else{
            handleObjectInventoryChange('Quantity', quantity)
        }
    }

    const handleKeyPress = (event) => {
        const { key } = event.nativeEvent;
        setIsFocusQuantity(false)
        setIsFocusShelfPosition(false)
        setIsfocusLocationCode(false)
        switch (key) {
          case 'F2':
            setIsFocusShelfPosition(true)
            break;
          case 'F4':
            setIsFocusShelfPosition(true)
            break;
          case 'F3':
            setIsfocusLocationCode(true)
            break;
          default:
            break;
        }
      };

    const handleChange = () => {

    }

    // React.useEffect(() => {
    //     // Lắng nghe sự kiện phím
    //     KeyEvent.onKeyDownListener((keyEvent) => {
    //       console.log(`Key pressed: ${keyEvent.keyCode}`);
    //       // Ví dụ kiểm tra phím F2
    //     //   if (keyEvent.keyCode === 113) { // Key code cho F2
    //     //     console.log('F2 was pressed');
    //     //   }
    //     });
    
    //     // Cleanup listener
    //     return () => {
    //       KeyEvent.removeKeyDownListener();
    //     };
    //   }, []);

    return (
        <ScrollView>
            <View style={styles.container}>
                <View >
                    <TouchableOpacity onPress={() => handleNavigationToListChecked()} style={styles.head}>
                        <FontAwesomeIcon size={15} color={palette.Light_Blue} icon={faList} />
                        <Text style={styles.textHead}>Danh sách sản phẩm đã quét</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.body}>
                    <View style={styles.area}>
                        <CCustomInput isFocus={isFocusShelfPosition} value={ivnLocate?.LocationCode} onBlurValue={(value) => handleGetLoctionCodeInfo(value)} height={40} label="Vị trí quầy kệ (F2)" showScanButton={true} />
                    </View>

                    <View style={styles.area}>
                        <CCustomInput isFocus={isFocusLocationCode} editable={editableInputProduct} height={40} label="Nhập mã kiểm kê (F3)" showScanButton={true} />
                    </View>

                    <View style={styles.area}>
                        <CCustomInput isFocus={isFocusQuantity} typeInput="numeric" value={inventory?.Quantity.toString()} onBlurValue={(value) => handleGetQuantity(Number(value))} titleLockChecked='Khóa nhập số lượng' showLockChecked={true} height={40} label="Số lượng (F4)" showScanButton={false} />
                    </View>
                </View>

                {/* Các nút Action */}
                <View style={styles.btnArea}>
                <TouchableOpacity onPress={() => handleChange()} style={[styles.btnAction, styles.btnClose]}>
                        <Text style={styles.textBtn}>ĐÓNG</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.btnAction, styles.btnUpdate, isDisableBtnSave ?  {opacity: 0.8, pointerEvents: 'none'}  : {}]}>
                        <Text style={styles.textBtn}>CẬP NHẬT</Text>
                    </TouchableOpacity>

                </View>
            </View>
        </ScrollView>
    )
}

export default SrcInventoryCheckDetail