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
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import { number } from "zod";


const getWidth = () => {
    return Dimensions.get('window').width;
}

const getHeight = () => {
    return Dimensions.get('window').height;
}



const SrcCartCheckout: React.FC = (props: any) => {
    const [cartData, setCartData] = useState(new MDetailCardModel())
    const [product, setProduct] = useState(new MProductModel())
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.ONLINE_MARKETPLACE_FUNCTION);
    const apiFunction = useApiFunction(functionCache);
    
    const cart = props.route.params;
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

    const [amountInput, setAmountInput] = useState(null);
    const [selectedAmount, setSelectedAmount] = useState(0);

    const [selectedActions, setSelectedActions] = useState([]);



    const [actions, setActions] = useState([
        { id: 1, text: null, icon: faGift, value: null },
        { id: 2, text: null, icon: faCopy, value: null },
        { id: 3, text: null, icon: faCreditCard, value: null },
        { id: 4, text: null, icon: faDollarSign, value: null}
      ]);

      const handleActionPress = (id) => {
        // Tạo bản sao của mảng actions để update
        const updatedActions = [...actions];
    
        // Kiểm tra xem action đã được chọn hay chưa
        const isSelected = selectedActions.includes(id);
    
        // Cập nhật mảng selectedActions
        if (isSelected) {
            setSelectedActions(selectedActions.filter(actionId => actionId !== id)); // Xóa ID khỏi mảng
        } else {
            setSelectedActions([...selectedActions, id]); // Thêm ID vào mảng
        }
    
        // Reset tất cả các action về giá trị ban đầu
        updatedActions.forEach(action => {
            if (!selectedActions.includes(action.id)) {
                action.value = null; // Chỉ reset giá trị nếu action không được chọn
            }
        });
    
        // Xử lý riêng từng action
        switch (id) {
            case 1:
               
                break;
            case 2:
               
                break;
            case 3:
              
                break;
            case 4:
                
                break;
        }
    
        // Cập nhật lại state của actions
        setActions(updatedActions);
    };
    

    
    const handleAmountPress = (amount) => {
        setSelectedAmount(amount);
        
    };

    const handleAmountInput = (amount) => {
        const rawValue = amount.replace(/,/g, '');
        setSelectedAmount(Number(rawValue));
        
    };

    
    useEffect(() => {
       if(cart){
        setCartData(cart)
       }
    },[cart])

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

    
    const bindingValue = (action) => {
        return action
    }

   

const handleBack = () => {
    props.navigation.navigate(ENUM_SCREEN_NAME.SHOPPING_CART_SCREEN)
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
                    <Text  style={[styles.cartLabel,{fontWeight:'bold'}]}>: {cartData.CartPayment.toLocaleString('en-US')}</Text>
                </View>
                {/* tự tính */}
                <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel]}>Tổng tiền ĐÃ trả</Text>
                    <Text  style={[styles.cartLabel,{fontWeight:'bold',color:palette.Light_Blue}]}>: {selectedAmount.toLocaleString('en-US')}</Text>
                </View>
                <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel,{fontWeight:'bold',color:palette.Red_500}]}>CÒN LẠI</Text>
                    <Text  style={[styles.cartLabel,{fontWeight:'bold',color:palette.Red_500}]}>: { (cartData.CartPayment - selectedAmount).toLocaleString('en-US')} </Text>
                </View>

            </View>

            <View style={styles.product}>
                <CCustomInput placeholder="Nhập số tiền" label="Tiền mặt khách trả" colorLabel="black" isNumber={true} typeInput="number"
                   onBlurValue={handleAmountInput} value={selectedAmount.toLocaleString('en-US')}/>
                    <View style={{flexDirection:'row',gap:120}}>

               <View style={styles.buttonContainer}>
                    <TouchableOpacity style={styles.amountButton} onPress={() => handleAmountPress(500000)}>
                        <Text style={styles.buttonText}>F5.</Text>
                        <Text style={styles.buttonText}>500.000</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.amountButton} onPress={() => handleAmountPress(1000000)}>
                        <Text style={styles.buttonText}>F6.</Text>
                        <Text style={styles.buttonText}>1.000.000</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.amountButton} onPress={() => handleAmountPress(1500000)}>
                        <Text style={styles.buttonText}>F7.</Text>
                        <Text style={styles.buttonText}>1.500.000</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.amountButton} onPress={() => handleAmountPress(2000000)}>
                        <Text style={styles.buttonText}>F8.</Text>
                        <Text style={styles.buttonText}>2.000.000</Text>
                    </TouchableOpacity>
                </View>

                <View>

                <TouchableOpacity style={styles.confirmButton} onPress={() => handleAmountPress(cartData.CartPayment)}>
                    <Text style={styles.buttonTextDutien}>F10.</Text>
                    <Text style={styles.buttonTextDutien}>ĐỦ TIỀN</Text>
                </TouchableOpacity>
                </View>
                    </View>
    
            </View>

            <View style={{ alignItems: 'flex-end', paddingBottom: 10}}>
            
            {actions.map((action) => (
        <View key={action.id} style={styles.amountAction}>
          <Text style={{color:palette.DarkGreen, fontSize: 16, fontWeight:'bold', marginTop:5}}>
                {/* {bindingValue(action)} */}
            </Text>
          <TouchableOpacity onPress={() => handleActionPress(action.id)}>
            <FontAwesomeIcon 
              style={styles.icon} 
              size={20} 
              icon={action.icon} 
              color={
                selectedActions.includes(action.id)
                  ? palette.DarkGreen // Màu được chọn 
                  : palette.Gray_600 // Màu mặc định
              } 
            />
          </TouchableOpacity>
        </View>
      ))}
           
            </View>
    </ScrollView>

    {!isKeyboardVisible && <View style={styles.footer}>
           <View style={styles.btnArea}>
                <TouchableOpacity style={[styles.btnAction, styles.btnBack]} onPress={handleBack}>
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
    },
    amountAction:{
        flexDirection:'row',
        alignItems:'center',
        gap:10,
        justifyContent:'center'
    }

})

export default SrcCartCheckout;