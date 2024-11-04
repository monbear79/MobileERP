import { BackHandler, Button, Dimensions, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react';
import styles from "./SrcPackageCompletionDetailStyles";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faLockOpen } from "@fortawesome/free-solid-svg-icons";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";

const SrcPackageCompletion: React.FC = (props: any) => {
    const [codePrinter, setCodePrinter] = React.useState()
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
    const [editablePrinterInput, setEditablePrinterInput] = React.useState(true)

    const handleBack = () =>{
        navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN)
    }

    const handleGetCodePrinter = (data) => {
        if(data){
            setEditablePrinterInput(false)
        }else{
            setEditablePrinterInput(true)
        }
        setCodePrinter(data)
    }

    const handleUnlockPrinter = () =>{
        setEditablePrinterInput(true)
    }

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

                    <View style={styles.printerArea}>
                        <View style={styles.inputPrintArea}>
                            <CCustomInput onBlurValue={handleGetCodePrinter} editable={false} showScanButton={true} label="Mã máy in"/>
                        </View>
                        {/* <TouchableOpacity onPress={() => handleUnlockPrinter()} style={styles.btnPrinter}>
                            <FontAwesomeIcon style={styles.iconPrinter} icon={faLockOpen}/>
                        </TouchableOpacity> */}
                    </View>
                    
                </View>

            <View style={styles.btnArea}>
                <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction, styles.btnBack]}>
                    <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnDelete]}>
                    <Text style={styles.textBtn}>IN VẬN ĐƠN</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnNext]}>
                    <Text style={styles.textBtn}>HOÀN TẤT</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
   
    )
}

export default SrcPackageCompletion

