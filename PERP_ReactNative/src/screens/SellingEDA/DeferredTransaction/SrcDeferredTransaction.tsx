import { useToast } from "@/shared/contexts/toast.context";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import MReponseModel from "@/shared/models/M-Reponse.model";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { palette } from "@/theme/themes";
import { faList,faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { useNavigation } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { BackHandler, Dimensions, Keyboard, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import MDetailCardModel from "../shared/models/M-DetailCart.model";
import Validator from "@/shared/utils/dataValidate";
import MProductModel from "../shared/models/M-Product.model";
import { Image } from "react-native";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import FormContainerAnimated from "@/shared/components/C-FormContainerAnimated/FormContainerAnimated";



const getWidth = () => {
    return Dimensions.get('window').width;
}

const getHeight = () => {
    return Dimensions.get('window').height;
}

const SrcDeferredTransaction: React.FC = (props: any) => {

    const [cartData, setCartData] = useState(new MDetailCardModel())
    const [product, setProduct] = useState(new MProductModel())
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION);
    const apiFunction = useApiFunction(functionCache);
    
    const cart:MDetailCardModel = props.route.params;
    const [selectCode, setSelectCode] = React.useState(false)
    const [requestFocusCode, setRequestFocusCode] = React.useState(false)
    // api call
    
    const APICheckSecurityCode = apiFunction.CheckSecurityCode();
    const APIHoldCart = apiFunction.HoldCart();

    //loading
    const [loadingStates, setLoadingStates] = React.useState({
        ReturnProductInCart: false,
        CheckSecurityCode: false,
    });

    //variable
    const {showToast} = useToast();

    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('');
    const [isKeyboardVisible, setKeyboardVisible] = useState(false);
    

    //#region  Effect

     //loading
     React.useEffect(() => {
        setLoadingStates(prev => ({
            ...prev,
            CheckSecurityCode: APICheckSecurityCode.loading,
            HoldCart: APIHoldCart.loading,
        }));
    }, [APICheckSecurityCode.loading, APIHoldCart.loading]);


    useEffect(() => {
        if(cart){
            setCartData(cart);
            setProduct(cart.LastItem)
        }
    },[cart,])

    useEffect(() => {
        const keyboardShowListener = Keyboard.addListener(
            'keyboardDidShow',
            () => setKeyboardVisible(true)
        );
        const keyboardHideListener = Keyboard.addListener(
            'keyboardDidHide',
            () => setKeyboardVisible(false)
        );
    
        return () => {
            keyboardShowListener.remove();
            keyboardHideListener.remove();
        };
    }, []);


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

    //#endregion



    //#region API

    const CheckSecurityCode = async (cart:MDetailCardModel,value) => {
        setSelectCode(false)
        setRequestFocusCode(false)
        if(Validator.hasValue(value)){
            try {
                const result: MReponseModel = await APICheckSecurityCode.fetchData(cart)
                if(result){
                    if(result.StatusCode == 0){
                        setCartData({...cartData,PowerCard: value})
                        if(APICheckSecurityCode.loading == false){
                            showToast("Security Code hợp lệ",ENumToastType.SUCCESS)
                            HoldCart(cart);
                        }
                    }
                    else{
                        if(Validator.hasValue(result.ErrorString)){
                            setShowDialog(true)
                            setMessageDialog(result.ErrorString);
                        }else{
                            showToast("Đã xảy ra lỗi khi Kiểm tra Sercurity Code")
                        }
                        setRequestFocusCode(true)
                    }
                }
            } catch (error) {
                setShowDialog(true)
                setMessageDialog(error);
            }
    }else{
        setRequestFocusCode(true)
        setSelectCode(true)
        showToast("Bạn chưa nhập vào SERCURITY CODE",ENumToastType.WARNING)
    }
}


    const HoldCart = async (cart:MDetailCardModel) => {
        try {
            const result: MReponseModel = await APIHoldCart.fetchData(cart)
            if(result){
                if(result.StatusCode == 0){
                    if(APIHoldCart.loading == false){
                        showToast("Hoãn hóa đơn thành công",ENumToastType.SUCCESS)
                        props.navigation.navigate(ENUM_SCREEN_NAME.LOYAL_CUSTOMER_SCREEN)
                    }
                }
                else{
                    if(Validator.hasValue(result.ErrorString)){
                        setShowDialog(true)
                        setMessageDialog(result.ErrorString);
                    }
                }
            }
        } catch (error) {
            setShowDialog(true)
            setMessageDialog(error);
        }
    }

    //#endregion

    //#region  Function

   

    const handleBack = () => {
        props.navigation.navigate(ENUM_SCREEN_NAME.SHOPPING_CART_SCREEN)
    }

    //#endregion

    return(
        <View style={styles.container}>
              <CLoading loading={Object.values(loadingStates).some(loading => loading)} />
              <CDialog visible={showDialog} onClose={() => setShowDialog(false)} title={'Lỗi'} message={messageDialog} />
            <View style={styles.cart}>
            <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel,{fontWeight:'bold'}]}>Thông tin Giỏ hàng</Text>
                    <Text  style={[styles.cartLabel,{fontWeight:'bold',color:palette.DarkGreen}]}>{ cartData.CartNo ? ' | '+ cartData.CartNo : ''}</Text>
                </View>
            <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel]}>Tổng cộng giá gốc</Text>
                    <Text  style={[styles.cartLabel,{fontWeight:'bold'}]}>: {cartData.CartBaseAmount.toLocaleString('en-US')}</Text>
                </View>
                <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel]}>Giảm giá bán lẻ</Text>
                    <Text  style={[styles.cartLabel,{}]}>: {cartData.CartDiscountAllocation.toLocaleString('en-US')}</Text>
                </View>
                <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel]}>Giảm giá hóa đơn</Text>
                    <Text  style={[styles.cartLabel,{}]}>: { cartData.CartDiscountAmount != 0 ?'- '+cartData.CartDiscountAmount.toLocaleString('en-US') : 0}</Text>
                </View>
                <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel]}>Tổng giá trị bán</Text>
                    <Text  style={[styles.cartLabel,{fontWeight:'bold'}]}>: {cartData.CartAmount.toLocaleString('en-US')}</Text>
                </View>
                <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel]}>Chiết khấu KHTT</Text>
                    <Text  style={[styles.cartLabel,{}]}>: { cartData.CartCardDiscount != 0 ? '- '+cartData.CartCardDiscount.toLocaleString('en-US') : 0}</Text>
                </View>
                <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel,{fontWeight:'bold',color:palette.Red_500}]}>PHẢI TRẢ</Text>
                    <Text  style={[styles.cartLabel,{fontWeight:'bold',color:palette.Red_500}]}>: {cartData.CartPayment.toLocaleString('en-US') + '       '} <Text style={{color:palette.Light_Blue}}>{' | '+ cartData.CashBack}</Text></Text>
                </View>
            </View>

        <View style={styles.footer}>
            <View>
                <Text style={{textAlign:'center',color:palette.Red_500,paddingBottom:2}}>Vui lòng nhập SECURITY CODE để hoãn giao dịch</Text>
                <Text style={{textAlign:'center',color:palette.Red_600,paddingBottom:7,fontWeight:'bold'}}>{cartData.CartNo}</Text>
                <CCustomInput
                 placeholder="Nhập Security Code"
                  label="" showScanButton={true}
                  focusable={selectCode}  requestFocus={requestFocusCode} selectTextOnFocus={true} isFocus={true}
                onBlurValue={(value) =>CheckSecurityCode(cartData,value)}/>
            </View>

           <View style={styles.btnArea}>
                <FormContainerAnimated show={!isKeyboardVisible}>
                    <TouchableOpacity style={[styles.btnAction, styles.btnBack]} onPress={handleBack}>
                        <Text style={styles.textBtn}>ĐÓNG</Text>
                    </TouchableOpacity>
                </FormContainerAnimated>
            </View>
        </View>
</View>
    )

}

const styles = StyleSheet.create({
    container:{
        backgroundColor:'white',
        padding:10,
        flex:1
    },
   
    buttonKH:{
        flexDirection: 'row',
        alignItems: 'center',
        gap:10
    },
    label:{
        color:'black',
        fontSize:15
    },
    cart:{
        borderBottomWidth: 1,
        borderColor:palette.Gray_400,
        paddingBottom:5
    },
    cartItem1:{
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingTop: 3,
        paddingBottom:3,
        color: 'black',
    },
    cartLabel:{
        color:'black',
        fontSize:15,
        width: getWidth() - 190
    },
    

    footer:{
        paddingTop:5
    },
    btnArea: {
        flexDirection: 'row',
        paddingTop:10,
        gap:5,
        justifyContent:'center'
    },
    btnAction: {
        backgroundColor: palette.DarkGreen,
        padding: 10,
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
    },
 
    btnBack: {
        width: getWidth() * 0.35,
    },
  
    textBtn: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },
    

})


export default SrcDeferredTransaction;