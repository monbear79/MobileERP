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
import { StyleSheet, Text, TouchableOpacity, View } from "react-native"
import MDetailCardModel from "../shared/models/M-DetailCard.model";
import Validator from "@/shared/utils/dataValidate";
import MProductModel from "../shared/models/M-Product.model";
import { Image } from "react-native";

const SrcShoppingCart: React.FC = (props) => {
    const [cartData, setCartData] = useState(new MDetailCardModel())
    const [product, setProduct] = useState(new MProductModel())
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION);
    const apiFunction = useApiFunction(functionCache);
    const navigate = useNavigation();

    // api call
    const APIGetCart = apiFunction.GetCart();
    const APIGetCartDetails = apiFunction.GetCartDetails();
    //variable
    const {showToast} = useToast();

    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('');

    
    useEffect(() => {
        GetCart();
    },[])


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
                    <Text  style={[styles.cartLabel,{fontWeight:'bold',color:palette.DarkGreen}]}>{ cartData.CartNo ? ' | '+ cartData.CartNo : 'asd'}</Text>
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
                    <Text style={[styles.productLabel,{fontWeight:'bold'}]}>Sản phẩm quét gần nhất</Text>
                    <TouchableOpacity style={styles.buttonKH}>
                        <FontAwesomeIcon size={18} color={palette.Light_Blue} icon={faList} />
                        <Text style={[styles.productLabel,{color:palette.Light_Blue}]}>Xem giỏ hàng</Text>
                </TouchableOpacity>
                </View>
                <View style={styles.productItem2}>
                <Image
                    resizeMode="contain"
                    source={product?.ImageSetting ? { uri: product?.ImageSetting } : require('../../../assets/images/no-product.png')}
                    style={styles.imageProduct}
                    />
                    <Text>{product?.Barcode + '  | ' + product?.ProductName}</Text>
                </View>
            </View>
        </View>
    )

}

const styles = StyleSheet.create({
    container:{
        flex: 1,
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
        padding: 3,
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
        padding: 3,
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
        padding: 3,
        color: 'black',
    },
    productLabel:{
        color:'black',
        fontSize:15,
    },
    productItem2:{
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
    },
    imageProduct:{
        // flex: 1,
        height: '100%', 
        width: 100,
        // objectFit: 'contain'
    },
    



})

export default SrcShoppingCart;