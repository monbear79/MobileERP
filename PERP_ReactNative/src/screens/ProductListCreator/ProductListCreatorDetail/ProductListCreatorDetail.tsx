import { Button, Dimensions, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react'
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome"
import { palette } from "@/theme/themes"
import { faList } from "@fortawesome/free-solid-svg-icons"
import { NavigationProp, useNavigation } from "@react-navigation/native"
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum"
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput"
import styles from "./ProductListCreatorDetailStyles"
import CCustomDatePicker from "@/shared/components/C-CustomDatePicker/CCustomDatePicker"


const SrcProductListCreatorDetail: React.FC = (props: any) => {
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
    const handleNavigationToListChecked = () => {
        navigation.navigate(ENUM_SCREEN_NAME.PRODUCT_LIST_CREATOR_LIST_SCREEN)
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
                        <CCustomInput titleLockChecked='Khóa nhập số lượng' showLockChecked={true} height={40} label="Vị trí quét" />
                    </View>

                    <View style={[styles.area, styles.productIDArea]}>
                        <View style={styles.inputIdProduct}>
                            <CCustomInput height={40} label="Nhập mã sản phẩm (F3)" showScanButton={true} />
                            <View style={[styles.area, styles.nameProductArea]}>
                            <Text style={styles.textProduct}>Tên sản phẩm</Text>
                            <Text numberOfLines={2} style={styles.textProduct}>
                                Kẹo nổ Meisan vị nho 5g
                            </Text>
                    </View>
                        </View>
                        <View>
                            <Image source={{ uri: 'https://cellphones.com.vn/sforum/wp-content/uploads/2024/02/avatar-anh-meo-cute-3.jpg' }} style={styles.imageProduct} />
                        </View>
                    </View>



                    <View style={styles.area}>
                        <CCustomInput titleLockChecked='Khóa nhập số lượng' showLockChecked={true} height={40} label="Số lượng (F4)" showScanButton={true} />
                    </View>

                    <View style={styles.area}>
                        <CCustomDatePicker label="Date sản phẩm" titleLockChecked="Khóa nhập date" showLockChecked={true} />
                    </View>

                    <View style={styles.area}>
                        <CCustomInput titleLockChecked='Khóa nhập ghi chú' showLockChecked={true} height={40} label="Ghi chú" />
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
export default SrcProductListCreatorDetail