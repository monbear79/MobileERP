import { Button, Dimensions, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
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


const SrcInventoryCheckDetail: React.FC = (props: any) => {
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
    const [isLoading, setIsLoading] = React.useState(false)
    const token = zustandMMKVStorage.getItem('token');
    const Toast = useToast()

    const handleNavigationToListChecked = () => {
        navigation.navigate(ENUM_SCREEN_NAME.INVENTORY_CHECK_LIST_SCREEN)
    }

        //#region API
        const APIGetInventoryLocation = async (location: string) => {
            setIsLoading(true)
            try {
                const response = await fetch('http://172.16.10.86:75/pos/onl/api/mob/GetMobileProduct', {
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
                if(jsonData.StatusCode == 0 && !jsonData.ErrorString){
                  
             
                }else{
                    Toast.showToast(jsonData.ErrorString, ENumToastType.WARNING)
                }
                setIsLoading(false)
            } catch {
                setIsLoading(false)
            }
        }

        const APIGetInventoryUpdate = async (ivn: MInventoryModel) => {
            setIsLoading(true)
            try {
                const response = await fetch('http://172.16.10.86:71/pos/onl/api/mob/GetInventoryUpdate', {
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
                if(jsonData.StatusCode == 0 && !jsonData.ErrorString){
                  
             
                }else{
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
                        <CCustomInput height={40} label="Vị trí quầy kệ (F2)" showScanButton={true} />
                    </View>

                    <View style={styles.area}>
                        <CCustomInput height={40} label="Nhập mã kiểm kê (F3)" showScanButton={true} />
                    </View>

                    <View style={styles.area}>
                        <CCustomInput titleLockChecked='Khóa nhập số lượng' showLockChecked={true} height={40} label="Số lượng (F4)" showScanButton={true} />
                    </View>
                </View>

                {/* Các nút Action */}
                <View style={styles.btnArea}>
                    <TouchableOpacity style={[styles.btnAction, styles.btnUpdate]}>
                        <Text style={styles.textBtn}>CẬP NHẬT</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction, styles.btnClose]}>
                        <Text style={styles.textBtn}>ĐÓNG</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    )
}

export default SrcInventoryCheckDetail