import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { useToast } from "@/shared/contexts/toast.context";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import MReponseModel from "@/shared/models/M-Reponse.model";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import Validator from "@/shared/utils/dataValidate";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { palette } from "@/theme/themes";
import CheckBox from "@react-native-community/checkbox";
import React, { useEffect, useState } from "react";
import { BackHandler, Dimensions, Keyboard, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faList } from "@fortawesome/free-solid-svg-icons";
import SimpleCircleCheckbox from "../shared/components/CircleCheckbox";


const getWidth = () => {
    return Dimensions.get('window').width;
}

const getHeight = () => {
    return Dimensions.get('window').height;
}


const MarketPlaceReturnDetail: React.FC = ((props: any) => {

    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION);
    const apiFunction = useApiFunction(functionCache);
    const loyalCustomerCache = zustandMMKVStorage.getItem('LoyalCustomer')
    const [isKeyboardVisible, setKeyboardVisible] = useState(false);
    // api call
    const APIGetListCard = apiFunction.GetListCard();
    
    //variable
    const {showToast} = useToast();

    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('')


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

    const handleBack = () => {
        props.navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN)
    }
    const [isChecked, setIsChecked] = useState(false);

    return (
        <View style={styles.container}>
            <CLoading loading={false}></CLoading>
            <CDialog visible={showDialog} onClose={() => setShowDialog(false)} title={'Lỗi'} message={messageDialog} />
        
          <ScrollView style={styles.grid}>
       
          </ScrollView>

        <View style={styles.footer}>
            <View style={{flexDirection:'row',justifyContent:'space-between'}}>
                <Text style={[styles.label,{color:'black',fontWeight:'bold'}]}>Hình thức trả hàng</Text>
                <TouchableOpacity style={styles.buttonKH} >
                        <FontAwesomeIcon size={18} color={palette.Light_Blue} icon={faList} />
                        <Text style={[styles.label,{color:palette.Light_Blue, fontWeight:'500'}]}>Phiếu trả hàng</Text>
                </TouchableOpacity>
            </View>
            <View style={{flexDirection:'row',justifyContent:'flex-start', gap:50,paddingTop:5,paddingBottom:5}}>
                <View style={{flexDirection:'row',gap:5,alignItems:'center'}}>
                    <SimpleCircleCheckbox
                        checked={isChecked}
                        onValueChange={setIsChecked}
                        color={palette.DarkGreen}
                        size={24}
                    />
                    <Text style={[styles.label]}>Trả sản phẩm</Text>
                </View>
                <View style={{flexDirection:'row',gap:5,alignItems:'center'}}>
                    <SimpleCircleCheckbox
                        checked={isChecked}
                        onValueChange={setIsChecked}
                        color={palette.DarkGreen}
                        size={24}
                    />
                    <Text style={[styles.label]}>Trả hóa đơn</Text>
                </View>
               
            </View>
            <CCustomInput label="Hóa đơn mua hàng" placeholder="Nhập mã hóa đơn"  showScanButton={true}></CCustomInput>
            {!isKeyboardVisible && <View style={styles.btnArea}>
                <TouchableOpacity style={[styles.btnAction, styles.btnCancel]} onPress={handleBack}>
                    <Text style={styles.textBtn}>ĐÓNG</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnCancel]} onPress={handleBack}>
                    <Text style={styles.textBtn}>IN</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnCancel]} onPress={handleBack}>
                    <Text style={styles.textBtn}>TẠO MỚI</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnCancel]} onPress={handleBack}>
                    <Text style={styles.textBtn}>LƯU</Text>
                </TouchableOpacity>
               
            </View>}
        </View>
        </View>
      );

})

const styles = StyleSheet.create({
    container:{
        flex: 1,
        backgroundColor:'white',
        padding:10,
    },
    title:{
        fontSize:14,
        fontWeight:'bold',
        color:palette.DarkGreen,
        paddingBottom:10,
    },
    grid:{
       marginBottom:130,
    },
    
    label:{
        color:'black',
        fontSize:14,
    },
    buttonKH:{
        flexDirection: 'row',
        alignItems: 'center',
        gap:10
    },
    footer:{
        position:'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor:'white',
        padding: 10,
        borderTopWidth: 1,
        borderColor:palette.Gray_400,
    },
    btnArea: {
        flexDirection: 'row',
        paddingTop:10,
        gap:10
    },
    btnAction: {
        backgroundColor: palette.DarkGreen,
        padding: 7,
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnCancel: {
        width: getWidth() * 0.22,
    },
    textBtn: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },
    
});


export default MarketPlaceReturnDetail
