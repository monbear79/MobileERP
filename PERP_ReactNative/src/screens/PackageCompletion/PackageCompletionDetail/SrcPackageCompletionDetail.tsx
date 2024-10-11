import { Button, Dimensions, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react';
import styles from "./SrcPackageCompletionDetailStyles";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { useNavigation } from "@react-navigation/native";

const SrcPackageCompletion: React.FC = (props: any) => {

    const navigation = useNavigation()

    const handleBack = () =>{
        navigation.goBack()
    }

    return(
        <ScrollView style={styles.container}>
            <View style={styles.viewArea}>
                    <View style={styles.area}>
                        <CCustomInput label="Đơn hàng hoàn tất đóng gói" showScanButton={true}/>
                    </View>

                    <View style={styles.area}>
                        <CCustomInput label="Số kiện hàng" showScanButton={false}/>
                    </View>
                    
                    <View style={[styles.areaFlex]}>
                        <View style={styles.inputFlexArea}>
                            <CCustomInput label="Cân nặng (kg)" height={25} showScanButton={false}/>
                        </View>
                        <View style={styles.inputFlexArea}>
                            <CCustomInput label="Dài (cm)" height={25} showScanButton={false}/>
                        </View>
                    </View>
                    <View style={[styles.areaFlex]}>
                        <View style={styles.inputFlexArea}>
                            <CCustomInput label="Rộng (cm)" height={25} showScanButton={false}/>
                        </View>
                        <View style={styles.inputFlexArea}>
                            <CCustomInput label="Cao (cm)" height={25} showScanButton={false}/>
                        </View>
                    </View>

                    <View style={styles.blockInfo}>
                        <View style={styles.areaInfo}>
                            <View style={styles.blockText}>
                                <Text style={styles.primaryText}>Khách hàng: </Text>
                            </View>
                        </View>
                        
                        <View style={styles.areaInfo}>
                            <View style={styles.blockText}>
                                <Text style={styles.primaryText}>Địa chỉ giao hàng</Text>
                                <Text numberOfLines={2} style={styles.primaryText}></Text>
                            </View>
                        </View>

                        <View style={styles.areaInfo}>
                            <View style={styles.blockText}>
                                <Text style={styles.primaryText}>Kênh bán hàng:</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.area}>
                        <CCustomInput label="Mã máy in" showScanButton={true} editable={false} />
                    </View>
                </View>

                <View style={styles.btnArea}>
                        <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction, styles.btnBack]}>
                            <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.btnAction, styles.btnDelete]}>
                            <Text style={styles.textBtn}>HỦY</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.btnAction, styles.btnNext]}>
                            <Text style={styles.textBtn}>HOÀN TẤT</Text>
                        </TouchableOpacity>
                    </View>
        </ScrollView>
   
    )
}

export default SrcPackageCompletion

