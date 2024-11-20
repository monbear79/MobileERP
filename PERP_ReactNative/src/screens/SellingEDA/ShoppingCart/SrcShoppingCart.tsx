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
import MDetailCardModel from "../shared/models/M-DetailCard.model";
import Validator from "@/shared/utils/dataValidate";
import MProductModel from "../shared/models/M-Product.model";
import { Image } from "react-native";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";

const getWidth = () => {
    return Dimensions.get('window').width;
}

const getHeight = () => {
    return Dimensions.get('window').height;
}


const SrcShoppingCart: React.FC = (props) => {
    const [cartData, setCartData] = useState(new MDetailCardModel())
    const [product, setProduct] = useState(new MProductModel())
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION);
    const apiFunction = useApiFunction(functionCache);
    const navigate = useNavigation();

    // api call
    // const APIGetCart = apiFunction.GetCart();
    // const APIGetCartDetails = apiFunction.GetCartDetails();
    const APIGetCart = null;
    const APIGetCartDetails = null;
    //variable
    const {showToast} = useToast();

    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('');
    const [isKeyboardVisible, setKeyboardVisible] = useState(false);
    
    useEffect(() => {
        // GetCart();
    },[])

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


    const GetCart = async () => {
        try {

            const result: MReponseModel = await APIGetCart.fetchData({"CardID": 57860})
            if(result){
                if(result.ObjectReturn){
                    setCartData(result.ObjectReturn)
                    if(APIGetCart.loading == false){
                        showToast("Lấy thành công giỏ hàng",ENumToastType.SUCCESS)
                    }
                    GetCartDetails();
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
            setMessageDialog(error);
        }
}

const GetCartDetails = async () => {
    try {

        const result: MReponseModel = await APIGetCartDetails.fetchData({"CardID": 57860})
        if(result){
            if(result.ObjectReturn){
                setProduct(result.ObjectReturn[0])
                if(APIGetCart.loading == false){
                    showToast("Lấy thành công sản phẩm trong giỏ hàng",ENumToastType.SUCCESS)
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
        setMessageDialog(error);
    }
}

    return(
        <View style={styles.container}>
            <ScrollView>
            <View style={styles.customer}>
                <View style={styles.customerItem1}>
                <Text style={[styles.label,{fontWeight:'bold'}]}>Khách hàng</Text>
                <Text  style={[styles.label,{fontWeight:'bold',color:palette.DarkGreen}]}>{ ' | '+ cartData.CardNo}</Text>
                <TouchableOpacity style={styles.buttonKH}>
                    <FontAwesomeIcon size={18} color={palette.Gray_700} icon={faList} />
                    <Text style={styles.label}>Chọn KHTT</Text>
                </TouchableOpacity>
                </View>

                <View style={styles.customerItem1}>
                    <Text style={styles.label}>{cartData.CardName}</Text>

                    <View style={styles.buttonKH}>
                        <Text style={styles.label}>{' | '+ cartData.CardPoint} điểm</Text>
                        <TouchableOpacity>
                            <FontAwesomeIcon size={15} color={palette.Gray_700} icon={faTrash} />
                        </TouchableOpacity>
                    </View>
                    
                </View>
            </View>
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
                    <Text  style={[styles.cartLabel,{}]}>: {cartData.CartDiscountAmount.toLocaleString('en-US')}</Text>
                </View>
                <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel]}>Tổng giá trị bán</Text>
                    <Text  style={[styles.cartLabel,{fontWeight:'bold'}]}>: {cartData.CartAmount.toLocaleString('en-US')}</Text>
                </View>
                <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel]}>Chiết khấu KHTT</Text>
                    <Text  style={[styles.cartLabel,{}]}>: {cartData.CartCardDiscount.toLocaleString('en-US')}</Text>
                </View>
                <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel,{fontWeight:'bold',color:palette.Red_500}]}>PHẢI TRẢ</Text>
                    <Text  style={[styles.cartLabel,{fontWeight:'bold',color:palette.Red_500}]}>: {cartData.CartPayment.toLocaleString('en-US') + '       '} <Text style={{color:palette.Light_Blue}}>| 0</Text></Text>
                </View>

            </View>

            <View style={styles.product}>
                <View style={styles.productItem1}>
                    <Text style={[styles.productLabel]}>Sản phẩm quét gần nhất</Text>
                    <TouchableOpacity style={styles.buttonKH}>
                        <FontAwesomeIcon size={18} color={palette.Light_Blue} icon={faList} />
                        <Text style={[styles.productLabel,{color:palette.Light_Blue, fontWeight:'500'}]}>Xem giỏ hàng</Text>
                </TouchableOpacity>
                </View>
                <View style={styles.productItem2}>
                <Image
                    resizeMode='cover'
                    source={require('../../../assets/images/no-product.png')}
                    style={styles.imageProduct}
                    />
                    <Text>{'4901626058412' + '  |  ' + 'Bánh gạo phô mai hạnh nhân Sanko, kết hợp 2 loại phô mai đậm vị 65.2g (15 cái)'}</Text>
                </View>

                <View>
                    <View style={styles.cartItem1}>
                        <Text style={[styles.productLabel,{width:getWidth() * 0.43}]}>Quét sản phẩm bán</Text>
                        <Text style={[styles.productLabel,{color:palette.Red_500,width:getWidth() * 0.25}]}>| SKU: 2000</Text>
                        <Text style={[styles.productLabel,{color:palette.Light_Blue}]}>| SL: 3000</Text>
                    </View>
                    <CCustomInput placeholder="Nhập mã sản phẩm" label="" colorLabel="black" showScanButton={true}>
                        
                    </CCustomInput>
                </View>
            </View>
</ScrollView>
{!isKeyboardVisible && <View style={styles.footer}>
            <View style={styles.btnArea}>
                <View style={{flexDirection:'column',gap:5}}>
                <TouchableOpacity style={[styles.btnAction, styles.btnCancel]}>
                    <Text style={[styles.textBtn, styles.textBtnGroup]}>F4</Text>
                    <Text style={[styles.textBtn, styles.textBtnGroup]}>IN LẠI HĐ</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnCancel]}>
                    <Text style={[styles.textBtn, styles.textBtnGroup]}>F2</Text>
                    <Text style={[styles.textBtn, styles.textBtnGroup]}>HOÃN HĐ</Text>
                </TouchableOpacity>
                </View>
          
            <TouchableOpacity style={[styles.btnAction, styles.btnF7]}>
                <Text style={styles.textBtn}>F3</Text>
                <Text style={styles.textBtn}>TẠO MỚI</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btnAction, styles.btnChooseContinue]} >
                <Text style={styles.textBtn}>F9</Text>
                <Text style={styles.textBtn}>THANH TOÁN</Text>
            </TouchableOpacity>
            </View>
        </View>}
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
        paddingRight: getWidth() - 350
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