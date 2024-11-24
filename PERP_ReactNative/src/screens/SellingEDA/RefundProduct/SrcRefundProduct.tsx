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
import MDetailCardModel from "../shared/models/M-DetailCard.model";
import Validator from "@/shared/utils/dataValidate";
import MProductModel from "../shared/models/M-Product.model";
import { Image } from "react-native";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";

const getWidth = () => {
    return Dimensions.get('window').width;
}

const getHeight = () => {
    return Dimensions.get('window').height;
}



const SrcRefundProduct: React.FC = (props: any)=> {

    const [cartData, setCartData] = useState(new MDetailCardModel())
    const [product, setProduct] = useState(new MProductModel())
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION);
    const apiFunction = useApiFunction(functionCache);
    
    const cart:MDetailCardModel = props.route.params;
    // api call
    // const APIGetCart = apiFunction.GetCart();
    // const APIGetCartDetails = apiFunction.GetCartDetails();
    
    
    const APIReturnProductInCart = apiFunction.ReturnProductInCart();
    //variable
    const {showToast} = useToast();

    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('');
    const [isKeyboardVisible, setKeyboardVisible] = useState(false);
    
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

    const ReturnProductInCart = async (cart:MDetailCardModel) => {
        try {
            const result: MReponseModel = await APIReturnProductInCart.fetchData(cart)
            if(result){
                if(result.ObjectReturn){
                    if(APIReturnProductInCart.loading == false){
                        showToast("Trả hàng thành công",ENumToastType.SUCCESS)
                    }
                }
                else{
                    if(result.StatusCode && result.StatusCode != 0 || Validator.hasValue(result.ErrorString)){
                        setShowDialog(true)
                        setMessageDialog(result.ErrorString);
                    }else{
                        showToast("Đã xảy ra lỗi khi Trả hàng")
                    }
                }
            }
        } catch (error) {
            setShowDialog(true)
            setMessageDialog(error);
        }
    }

    const shoppingCart = () => {
        props.navigation.navigate(ENUM_SCREEN_NAME.SHOPPING_CART_DETAIL_SCREEN,cartData)
    }


    const handleBack = () => {
        props.navigation.navigate(ENUM_SCREEN_NAME.SHOPPING_CART_SCREEN)
    }

    const navigateBill = () => {
        props.navigation.navigate(ENUM_SCREEN_NAME.CART_CHECKOUT_SCREEN,cartData)
    }
    
    return(
        <View style={styles.container}>
            <ScrollView>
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

            <View style={styles.product}>
            <View style={styles.productItem1}>
                    <Text style={[styles.productLabel]}>Sản phẩm quét gần nhất</Text>
                    <TouchableOpacity style={styles.buttonKH} onPress={() => shoppingCart()} disabled={(cartData.Code == 0 || product.Code == 0)}>
                        <FontAwesomeIcon size={18} color={palette.Light_Blue} icon={faList} />
                        <Text style={[styles.productLabel,{color:palette.Light_Blue, fontWeight:'500'}]}>Xem giỏ hàng</Text>
                </TouchableOpacity>
                </View>
                <View style={styles.productItem2}>
                <Image
                    resizeMode="cover"
                    source={product.ImageThumb ? { uri: product.ImageThumb } : require('../../../assets/images/no-product.png')}
                    style={styles.imageProduct}
                />
                    <Text>{product.Barcode + '  |  ' + product.ProductName }</Text>
                </View>

               
            </View>
    </ScrollView>
<View style={styles.footer}>
            <View>
                <Text style={{textAlign:'center',color:palette.Red_500,paddingBottom:7}}>Vui lòng nhập SECURITY CODE để trả hàng</Text>
                <CCustomInput placeholder="Nhập Security Code" label="" showScanButton={true} onBlurValue={(value) =>ReturnProductInCart({...cartData,PowerCard:value})}/>
            </View>
            {!isKeyboardVisible  && <View style={styles.btnArea}>
                <TouchableOpacity style={[styles.btnAction, styles.btnBack]} onPress={handleBack}>
                    <Text style={styles.textBtn}>QUAY VỀ</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnChooseContinue]}  onPress={navigateBill}>
                    <Text style={styles.textBtn}>F9</Text>
                    <Text style={styles.textBtn}>THANH TOÁN</Text>
                </TouchableOpacity>
            </View>}
        </View>
        </View>
    )

}

const styles = StyleSheet.create({
    container:{
        flex:1,
        backgroundColor:'white',
        padding:10,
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
        width:200
    },
    product:{
        
    },
    productItem1:{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 3,
        paddingBottom:3,
        color: 'black',
    },
    productLabel:{
        color:'black',
        fontSize:15,
        fontWeight:'bold'
    },
    productItem2:{
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        gap:10,
        paddingBottom:5,
        paddingRight: getWidth() - 340
    },
    imageProduct:{
        // flex: 1,
      width:60,
      height:60
        // width: 400,
        // objectFit: 'contain'
    },

    footer:{
        position:'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor:'white',
        padding: 10,
    },
    btnArea: {
        flexDirection: 'row',
        paddingTop:10,
        gap:5
    },
    btnAction: {
        backgroundColor: palette.DarkGreen,
        padding: 5,
        borderRadius: 5,
        
        alignItems: 'center',
        justifyContent: 'center',
    },
 
    btnBack: {
        width: getWidth() * 0.35,
    },
    btnChooseContinue: {
        width: getWidth() * 0.59,
    },
    textBtn: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },
    textBtnGroup:{
        fontSize:10
    }

})

export default SrcRefundProduct;