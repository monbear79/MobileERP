import { useToast } from "@/shared/contexts/toast.context";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import MReponseModel from "@/shared/models/M-Reponse.model";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { palette } from "@/theme/themes";
import { faGift, faCreditCard, faFolder, faDollarSign , faCopy} from "@fortawesome/free-solid-svg-icons";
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



const SrcCartCheckout: React.FC = (props) => {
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

    const [amountInput, setAmountInput] = useState('');
    const [selectedAmount, setSelectedAmount] = useState(null);

    const handleAmountChange = (text) => {
        setAmountInput(text.replace(/[^0-9]/g, ''));
    };

    const handleAmountPress = (amount) => {
        setSelectedAmount(amount);
    };
    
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
            <View style={styles.cart}>
                <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel,{fontWeight:'bold'}]}>Thông tin Giỏ hàng</Text>
                    <Text  style={[styles.cartLabel,{fontWeight:'bold',color:palette.DarkGreen}]}>{ cartData.CartNo ? ' | '+ cartData.CartNo : ''}</Text>
                </View>

              
                <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel]}>Tổng tiền PHẢI trả</Text>
                    <Text  style={[styles.cartLabel,{fontWeight:'bold'}]}>: {cartData.CartAmount.toLocaleString('en-US')}</Text>
                </View>
                <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel]}>Tổng tiền ĐÃ trả</Text>
                    <Text  style={[styles.cartLabel,{fontWeight:'bold',color:palette.Light_Blue}]}>: {cartData.CartCardDiscount.toLocaleString('en-US')}</Text>
                </View>
                <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel,{fontWeight:'bold',color:palette.Red_500}]}>CÒN LẠI</Text>
                    <Text  style={[styles.cartLabel,{fontWeight:'bold',color:palette.Red_500}]}>: {cartData.CartPayment.toLocaleString('en-US')}</Text>
                </View>

            </View>

            <View style={styles.product}>
                <CCustomInput placeholder="Nhập số tiền" label="Tiền mặt khách trả" colorLabel="black" isNumber={true} value={amountInput}
                    onChangeValue={handleAmountChange}/>
                    <View style={{flexDirection:'row',gap:120}}>

               <View style={styles.buttonContainer}>
                    <TouchableOpacity style={styles.amountButton} onPress={() => handleAmountPress(50000)}>
                        <Text style={styles.buttonText}>F5.</Text>
                        <Text style={styles.buttonText}>500.000</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.amountButton} onPress={() => handleAmountPress(50000)}>
                        <Text style={styles.buttonText}>F6.</Text>
                        <Text style={styles.buttonText}>1.000.000</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.amountButton} onPress={() => handleAmountPress(50000)}>
                        <Text style={styles.buttonText}>F7.</Text>
                        <Text style={styles.buttonText}>1.500.000</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.amountButton} onPress={() => handleAmountPress(50000)}>
                        <Text style={styles.buttonText}>F8.</Text>
                        <Text style={styles.buttonText}>2.000.000</Text>
                    </TouchableOpacity>
                </View>

                <View>

                <TouchableOpacity style={styles.confirmButton}>
                    <Text style={styles.buttonTextDutien}>F10.</Text>
                    <Text style={styles.buttonTextDutien}>ĐỦ TIỀN</Text>
                </TouchableOpacity>
                </View>
                    </View>
    
            </View>

            <View style={{ alignItems: 'flex-end', paddingBottom: 10}}>
            
            <TouchableOpacity>
                <FontAwesomeIcon style={styles.icon} size={20} icon={faGift} color={palette.Gray_600} />
            </TouchableOpacity>
            <TouchableOpacity>
                <FontAwesomeIcon style={styles.icon} size={20} icon={faCopy} color={palette.Gray_600} />
            </TouchableOpacity>
            <TouchableOpacity>
                <FontAwesomeIcon style={styles.icon} size={20} icon={faCreditCard} color={palette.Gray_600} />
            </TouchableOpacity>
            <TouchableOpacity>
                <FontAwesomeIcon style={styles.icon} size={20} icon={faDollarSign} color={palette.Gray_600} />
            </TouchableOpacity>
            </View>
    </ScrollView>

    {!isKeyboardVisible && <View style={styles.footer}>
           <View style={styles.btnArea}>
                <TouchableOpacity style={[styles.btnAction, styles.btnBack]}>
                    <Text style={styles.textBtn}>QUAY VỀ</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnChooseContinue]} >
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
        marginTop:5,
        width: getHeight() - 430
    },
    buttonContainer: {
        flexDirection: 'column',
        justifyContent: 'space-between',
        paddingTop:10,
    },
    amountButton: {
       paddingBottom:5
    },

    confirmButton: {
        padding: 10,
        borderRadius: 5,
        alignItems: 'center',
    },
    buttonText: {
        color: palette.Light_Blue,
        textAlign: 'center',
    },
    buttonTextDutien:{
        color: palette.Red_500,
        textAlign: 'center',
    },

    icon:{
       
        marginTop: 10,
        marginBottom:5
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
        padding: 15,
        borderRadius: 5,
        
        alignItems: 'center',
        justifyContent: 'center',
    },
 
    btnBack: {
        width: getWidth() * 0.45,
    },
    btnChooseContinue: {
        width: getWidth() * 0.48,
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

export default SrcCartCheckout;