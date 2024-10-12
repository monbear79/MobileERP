import { Button, Dimensions, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react';
import styles from "./SrcInventoryCheckDetailStyles";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faList } from "@fortawesome/free-solid-svg-icons";
import { palette } from "@/theme/themes";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";


const SrcInventoryCheckDetail: React.FC = (props: any) => {
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();

    const handleNavigationToListChecked = () => {
        navigation.navigate(ENUM_SCREEN_NAME.INVENTORY_CHECK_LIST_SCREEN)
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