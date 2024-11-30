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
import { Dimensions, Keyboard, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import MDetailCartModel from "../shared/models/M-DetailCart.model";
import Validator from "@/shared/utils/dataValidate";
import MProductModel from "../shared/models/M-Product.model";
import { Image } from "react-native";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import MListCardModel from "../shared/models/M-ListCard.model";
import { custom, number } from "zod";
import FormContainerAnimated from "@/shared/components/C-FormContainerAnimated/FormContainerAnimated";

const getWidth = () => {
    return Dimensions.get('window').width;
}

const getHeight = () => {
    return Dimensions.get('window').height;
}


const SrcShoppingCart: React.FC = (props: any) => {
    const [cartData, setCartData] = useState(new MDetailCartModel())
    const [product, setProduct] = useState(new MProductModel())
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION);
    const apiFunction = useApiFunction(functionCache);
    
    const loyalCustomerCache = zustandMMKVStorage.getItem("LoyalCustomer");
    const cartDeferred = zustandMMKVStorage.getItem("CartDeferred");
   
    // api call
    const APIGetCart = apiFunction.GetCart();
    const APIUpdateCart = apiFunction.UpdateCart();
    const APIUpdateCartMembership = apiFunction.UpdateCartMembership();
    const APIPrintCart = apiFunction.PrintCart();
    //loading
    const [loadingStates, setLoadingStates] = React.useState({
        GetCart: false,
        UpdateCart: false,
        UpdateCartMembership:false,
        PrintCart: false,
    });
    //variable
    const {showToast} = useToast();

    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('');
    const [isKeyboardVisible, setKeyboardVisible] = useState(false);
    
   

    //#region  Effect

    useEffect(() => {
        GetCart();
    },[])

    

    //loading
    React.useEffect(() => {
        setLoadingStates(prev => ({
            ...prev,
            GetCart: APIGetCart.loading,
            UpdateCart: APIUpdateCart.loading,
            UpdateCartMembership: APIUpdateCartMembership.loading,
            PrintCart: APIPrintCart.loading,
        }));
    }, [APIGetCart.loading, APIUpdateCart.loading,APIUpdateCartMembership.loading,APIPrintCart.loading]);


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

    //#endregion

    //#region API

    const UpdateCart = async (barcode:string) => {
        if(Validator.hasValue(barcode)){
            try {
                const lastItem = new MProductModel();
                lastItem.Barcode = barcode
                lastItem.Quantity = 1
                const result: MReponseModel = await APIUpdateCart.fetchData({...cartData,LastItem:lastItem})
                if(result){
                    if(result.ObjectReturn){
                        setCartData(result.ObjectReturn)
                        zustandMMKVStorage.setItem('newCart',JSON.stringify(result.ObjectReturn))
                        setProduct(result.ObjectReturn.LastItem)
                        if(APIGetCart.loading == false){
                            showToast("Quét sản phẩm thành công",ENumToastType.SUCCESS)
                            barcode = ''
                        }
                    }
                    else{
                        if(result.StatusCode && result.StatusCode != 0 || Validator.hasValue(result.ErrorString)){
                            setShowDialog(true)
                            setMessageDialog(result.ErrorString);
                        }else{
                            showToast("Không tìm thấy sản phẩm")
                        }
                    }
                }
            } catch (error) {
                setShowDialog(true)
                setMessageDialog(error);
            }
        }else{
            showToast("Vui lòng nhập vào mã sản phẩm", ENumToastType.WARNING)
        }
    }

    const UpdateCartMembership = async (cart:MDetailCartModel) => {
            try {
                const result: MReponseModel = await APIUpdateCartMembership.fetchData(cart)
                if(result){
                    if(result.ObjectReturn){
                        setCartData(result.ObjectReturn)
                        setProduct(result.ObjectReturn.LastItem)
                        zustandMMKVStorage.setItem('newCart',JSON.stringify(result.ObjectReturn))
                        zustandMMKVStorage.removeItem('LoyalCustomer')
                        if(APIUpdateCartMembership.loading == false){
                            showToast("Làm mới Thông tin Khách hàng Thành công",ENumToastType.SUCCESS)
                        }
                    }
                    else{
                        if(result.StatusCode && result.StatusCode != 0 || Validator.hasValue(result.ErrorString)){
                            setShowDialog(true)
                            setMessageDialog(result.ErrorString);
                        }else{
                            showToast("Đã xảy ra lỗi khi làm mới thông tin")
                        }
                    }
                }
            } catch (error) {
                setShowDialog(true)
                setMessageDialog(error);
            }
        }

        const configParamGetCart = () => {
            const cus = gerItemCache(loyalCustomerCache);
            const cartDef = gerItemCache(cartDeferred)
            const newCart = gerItemCache(zustandMMKVStorage.getItem("newCart"));
            
            cartData.CardID = cus && cus.Code != 0 ? cus.Code : 0
            
            if (cartDef && Object.keys(cartDef).length > 0) {
                return cartDef;
            }
            if (newCart && Object.keys(newCart).length > 0) {
                return newCart;
            }
            if (cartData && Object.keys(cartData).length > 0) {
                return cartData;
            }
            
            
        
            const cart = Validator.hasValue(cartData) && cartData.CardID != 0 ? cartData :  
                         Validator.hasValue(cartDef) ? cartDef :  
                         Validator.hasValue(newCart) ? newCart : 
                         new MDetailCartModel();

            return cart;
        }

    const GetCart = async (addNew:boolean = false) => {
        try {
            const cart =  await configParamGetCart();
            const result: MReponseModel = await APIGetCart.fetchData(addNew ? new MDetailCartModel() : cart)
            if(result){
                if(result.ObjectReturn){
                    setCartData(result.ObjectReturn)
                    setProduct(result.ObjectReturn.LastItem)
                    if(APIGetCart.loading == false && result.ObjectReturn.CardID != 0 || result.ObjectReturn.Code != 0){
                        showToast("Lấy thành công giỏ hàng",ENumToastType.SUCCESS)
                    }
                }
                else{
                    if(result.StatusCode && result.StatusCode != 0 || Validator.hasValue(result.ErrorString)){
                        setShowDialog(true)
                        setMessageDialog(result.ErrorString);
                    }else{
                        showToast("Không tìm thấy thông tin")
                    }
                }
            }
        } catch (error) {
            setShowDialog(true)
            setMessageDialog(error instanceof Error ? error.message : String(error));
        }
    }

    const PrintCart = async (cart: MDetailCartModel) => {
        try {
            const result: MReponseModel = await APIPrintCart.fetchData(cart)
            if(result){
                if(result.ObjectReturn == 0 || result.StatusCode == 0){
                    if(APIPrintCart.loading == false){
                        showToast("In lại hóa đơn thành công",ENumToastType.SUCCESS)
                    }
                }
                else{
                    if(Validator.hasValue(result.ErrorString)){
                        setShowDialog(true)
                        setMessageDialog(result.ErrorString);
                    }else{
                        showToast("Đã xảy ra lỗi khi In ")
                    }
                }
            }
        } catch (error) {
            setShowDialog(true)
            setMessageDialog(error instanceof Error ? error.message : String(error));
        }
    }

    //#endregion
    
    //#region  Function
   
    const gerItemCache = (cache) => {
        if(!cache) return null
        const value = JSON.parse(cache.toString())
        return value
    }

    const addNewCart = () => {
        setCartData(new MDetailCartModel());
        setProduct(new MProductModel())
        GetCart(true);
    }

    const onClearLoyalCustomer = () => {
        const newCart = new MDetailCartModel();
        UpdateCartMembership(newCart)
    }
    const onNavigateKHTT = () => {
        props.navigation.navigate(ENUM_SCREEN_NAME.LOYAL_CUSTOMER_SCREEN)
    }

    const shoppingCart = (cart,product) => {
        if(cart && cart.Code != 0 || product.Code != 0){
            props.navigation.navigate(ENUM_SCREEN_NAME.SHOPPING_CART_DETAIL_SCREEN,cartData)
        }
    }

    const navigateScreen = (screen:string) => {
        props.navigation.navigate(screen,cartData)
    }

    //#endregion



    return(
        <View style={styles.container}>
             <CLoading loading={Object.values(loadingStates).some(loading => loading)} />
             <CDialog visible={showDialog} onClose={() => setShowDialog(false)} title={'Lỗi'} message={messageDialog} />
            <View style={styles.customer}>
                <View style={styles.customerItem1}>
                <Text style={[styles.label,{fontWeight:'bold'}]}>Khách hàng</Text>
                {cartData.CardID != 0 && <Text  style={[styles.label,{fontWeight:'bold',color:palette.DarkGreen}]}>
                {cartData.CardNo ? `  |  ${cartData.CardNo}` : ''}
                 </Text>}
                <TouchableOpacity style={styles.buttonKH}
                 onPress={onNavigateKHTT} disabled={cartData.Code != 0}>
                    <FontAwesomeIcon size={18} color={(cartData.Code != 0) ? palette.Gray_500 : palette.Light_Blue} icon={faList} />
                    <Text style={[styles.label,{color:(cartData.Code != 0)  ? palette.Gray_500 : palette.Light_Blue, fontWeight:'500'}]}>Chọn KHTT</Text>
                </TouchableOpacity>
                </View>

                <View style={styles.customerItem1}>
                    <Text style={styles.label}>{cartData.CardName}</Text>

                   {cartData.CardID != 0 &&  <View style={styles.buttonKH}>
                        <Text style={styles.label}>{  cartData.CardPoint > 0 ? ' | ' +cartData.CardPoint.toLocaleString('en-US') : 0} điểm</Text>
                        <TouchableOpacity onPress={onClearLoyalCustomer} disabled={ cartData && cartData.Code != 0}>
                            <FontAwesomeIcon size={15} color={ cartData && cartData.Code != 0 ? palette.Gray_500 :palette.Red_600} icon={faTrash} />
                        </TouchableOpacity>
                    </View>}
                    
                </View>
            </View>
                <View style={{height:getHeight()-250, paddingBottom:15}}>
            <ScrollView>
            <View style={styles.cart}>
                <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel,{fontWeight:'bold'}]}>Giỏ hàng</Text>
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
                    <TouchableOpacity style={styles.buttonKH} onPress={() => shoppingCart(cartData,product)} disabled={(cartData.Code == 0 || product.Code == 0)}>
                        <FontAwesomeIcon size={18} color={(cartData.Code == 0 || product.Code == 0) ? palette.Gray_500: palette.Light_Blue} icon={faList} />
                        <Text style={[styles.productLabel,{color: (cartData.Code == 0 || product.Code == 0) ? palette.Gray_500:palette.Light_Blue, fontWeight:'500'}]}>Xem giỏ hàng</Text>
                </TouchableOpacity>
                </View>
                <View style={styles.productItem2}>
                <Image
                    resizeMode="cover"
                    source={product.ImageThumb ? { uri: product.ImageThumb } : require('../../../assets/images/no-product.png')}
                    style={styles.imageProduct}
                />
                    <Text>{product.Barcode}  {product.ProductName ?  `| ${product.ProductName}` : '' }</Text>
                </View>

                <View>
                    <View style={styles.cartItem1}>
                        <Text style={[styles.productLabel,{width:getWidth() * 0.43}]}>Quét sản phẩm bán</Text>
                        <Text style={[styles.productLabel,{color:palette.Red_500,width:getWidth() * 0.25}]}>| SKU: {cartData.TotalSKU}</Text>
                        <Text style={[styles.productLabel,{color:palette.Light_Blue}]}>| SL: {cartData.TotalQuantity}</Text>
                    </View>
                    <View style={{ height:40}}>
                        <CCustomInput placeholder="Nhập mã sản phẩm" label="" colorLabel="black" showScanButton={true} onBlurValue={UpdateCart}/>
                    </View>
                        
                
                </View>
            </View>
    </ScrollView>
            </View>
 <View style={styles.footer}>
    <FormContainerAnimated show={!isKeyboardVisible}>
            <View style={styles.btnArea}>
                <View style={{flexDirection:'column',gap:5}}>
                <TouchableOpacity style={[styles.btnAction, styles.btnCancel, cartData.Code != 0 && cartData.IsProcess == false  ? {}: {pointerEvents: 'none', opacity: 0.7}]} 
                    onPress={() => PrintCart(cartData)}
                >
                    <Text style={[styles.textBtn, styles.textBtnGroup]}>F4</Text>
                    <Text style={[styles.textBtn, styles.textBtnGroup]}>IN LẠI HĐ</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnCancel,cartData.Code == 0 || cartData.IsProcess == false ? {pointerEvents: 'none', opacity: 0.7} : {}]} 
                onPress={()=> navigateScreen(ENUM_SCREEN_NAME.DEFERRED_TRANSACTION_SCREEN)}>
                    <Text style={[styles.textBtn, styles.textBtnGroup]}>F2</Text>
                    <Text style={[styles.textBtn, styles.textBtnGroup]}>HOÃN HĐ</Text>
                </TouchableOpacity>
                </View>
          
            <TouchableOpacity style={[styles.btnAction, styles.btnF7,cartData.IsProcess == false && cartData.Code != 0 ? {} : {pointerEvents: 'none', opacity: 0.7}]}
             onPress={addNewCart}>
                <Text style={styles.textBtn}>F3</Text>
                <Text style={styles.textBtn}>TẠO MỚI</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btnAction, styles.btnChooseContinue , cartData.Code == 0 || !(cartData.TotalQuantity > 0 && cartData.TotalSKU > 0) || cartData.IsProcess == false ? {pointerEvents: 'none', opacity: 0.7} : {}]} onPress={()=> navigateScreen(ENUM_SCREEN_NAME.CART_CHECKOUT_SCREEN)} >
                <Text style={styles.textBtn}>F9</Text>
                <Text style={styles.textBtn}>THANH TOÁN</Text>
            </TouchableOpacity>
            </View>
    </FormContainerAnimated>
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
    customer:{
        borderBottomWidth: 1,
        borderColor:palette.Gray_400,
        paddingBottom:5
    },
    customerItem1:{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 3,
        color: 'black',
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
        paddingBottom:5,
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
    product:{
        paddingBottom:5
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
        paddingRight: getWidth() - 350
    },
    imageProduct:{
        // flex: 1,
      width:50,
      height:50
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
        justifyContent:'space-between',
    },
    btnAction: {
        backgroundColor: palette.DarkGreen,
        padding: 3,
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnCancel: {
        width: getWidth() * 0.3,
    },
    btnF7: {
        width: getWidth() * 0.3,
    },
    btnChooseContinue: {
        width: getWidth() * 0.33,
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

export default SrcShoppingCart;