import { useToast } from "@/shared/contexts/toast.context";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { palette } from "@/theme/themes";
import { faGift, faCreditCard, faFolder, faDollarSign , faCopy} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import React, { useEffect, useState } from "react";
import { Alert, Dimensions, Keyboard, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import MDetailCardModel from "../shared/models/M-DetailCart.model";
import Validator from "@/shared/utils/dataValidate";
import MProductModel from "../shared/models/M-Product.model";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import FormContainerAnimated from "@/shared/components/C-FormContainerAnimated/FormContainerAnimated";
import MReponseModel from "@/shared/models/M-Reponse.model";
import MReturnCart from "../shared/models/M-ReturnCart.model";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import MShift from "../shared/models/M-Shift.model";
import CCustomSwipeList from "@/shared/components/C-CustomSwipeList/CCustomSwipeList";
import MVoucher from "../shared/models/M-Voucher.model";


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
    
    const cart:MDetailCardModel = props.route.params;
    // api call
    // const APIGetCart = apiFunction.GetCart();
    // const APIGetCartDetails = apiFunction.GetCartDetails();
     // api call
     const APIGetReturnPaymentCart = apiFunction?.GetReturnPaymentCart();
     const APIGetVoucherPaymentCart = apiFunction?.GetVoucherPaymentCart();
     const APIPaymentCart = apiFunction?.PaymentCart();

     //loading
    const [loadingStates, setLoadingStates] = React.useState({
        GetReturnPaymentCart: false,
        GetVoucherPaymentCart: false,
        PaymentCart: false
    });

    //variable
    const {showToast} = useToast();

    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('');
    const [isKeyboardVisible, setKeyboardVisible] = useState(false);


    const [selectedAmount, setSelectedAmount] = useState(0);
    const [selectedBankAmount, setSelectedBankAmount] = useState(0);
    const [selectedReturnAmount, setSelectedReturnAmount] = useState(0);
    const [selectedVoucherAmount, setSelectedVoucherAmount] = useState(0);
    const [selectedActions, setSelectedActions] = useState([]);

    const amounts = [
        { key: 'F5', value: 500000, display: '500.000' },
        { key: 'F6', value: 1000000, display: '1.000.000' },
        { key: 'F7', value: 1500000, display: '1.500.000' },
        { key: 'F8', value: 2000000, display: '2.000.000' }
      ];


    const [actions, setActions] = useState([
        { id: 1, text: 'phiếu mua hàng', icon: faGift, value: 0, show:false },
        { id: 2, text: 'phiếu trả hàng', icon: faCopy, value: 0, show:false },
        { id: 3, text: 'quẹt thẻ', icon: faCreditCard, value: 0, show:false },
        { id: 4, text: 'tiền mặt', icon: faDollarSign, value: 0, show:true}
      ]);

      const [originalValues] = useState(actions.map(action => action.value));
      const [selectedValues, setSelectedValues] = useState({});
      
      const [selectCode, setSelectCode] = React.useState(false)
      const [requestFocusCode, setRequestFocusCode] = React.useState(false)

      const [listReturnCart, setListReturnCart] = useState<MReturnCart[]>([]);
      const [listVoucher, setListVoucher] = useState<MVoucher[]>([]);
      const [shift,setShift] = useState(new MShift());

      //#region  Function
      const handleActionPress = (id) => {
        const updatedActions = [...actions];
        const index = id - 1;
        //default
        updatedActions[3].show = false;
        // Ẩn action đang được chọn trước đó (nếu có)
        if (selectedActions.length > 0) {
            const oldIndex = selectedActions[0] - 1;
            updatedActions[oldIndex].show = false;
        }
        
        // Set action mới
        setSelectedActions([id]);
        updatedActions[index].show = true;

        // Lưu giá trị cho action được chọn
        setSelectedValues(prev => ({
            ...prev,
            [id]: handleValueByID(id,index)
        }));

        setActions(updatedActions);
    };

    const handleValueByID = (id,index?) => {
        switch(id) {
            case 1:
                return selectedVoucherAmount
            case 2:
                return selectedReturnAmount
            case 3:
                const amout = cartData.CartPayment > (selectedAmount + selectedReturnAmount + selectedVoucherAmount) ? cartData.CartPayment - (selectedAmount + selectedReturnAmount + selectedVoucherAmount) : 0
                setSelectedBankAmount(amout)
                return amout;
            case 4:
                return  selectedAmount;

        }
    }

    const handleAmountButtonPress = async (value) => {
       
        const finalValue = typeof value === 'string' 
        ? Number(value.replace(/,/g, '')) 
        : value;
        await setSelectedAmount(finalValue);
        // Cập nhật amount và đợi nó hoàn thành
        // Sau đó mới update action với giá trị amount mới
        const updatedActions = [...actions];
        const actionId = 4; // action amount
        const index = actionId - 1;
    
        // Ẩn action đang được chọn trước đó (nếu có)
        if (selectedActions.length > 0) {
            const oldIndex = selectedActions[0] - 1;
            updatedActions[oldIndex].show = false;
        }
        
        // Set action mới
        setSelectedActions([actionId]);
        updatedActions[index].show = true;
        // Tính toán số tiền quẹt thẻ mới
        const bankAmount = selectedActions[2] ? cartData.CartPayment - finalValue : 0;

        setSelectedBankAmount(bankAmount);
    
        // Lưu giá trị với amount mới
        setSelectedValues(prev => ({
            ...prev,
            [actionId]: finalValue,  // Tiền mặt,
            3: bankAmount           // Tiền quẹt thẻ
        }));
    
        setActions(updatedActions);
    };

    const handleBankAmount = async (value) => {
        const finalValue = typeof value === 'string' 
        ? Number(value.replace(/,/g, '')) 
        : value;
        await setSelectedBankAmount(finalValue);
        setSelectedValues(prev => ({
            //Sử dụng trực tiếp value thay vì selectedAmount
            ...prev,
            3: finalValue           // Tiền quẹt thẻ
        }));
    }

    const handleDeleteReturn = (item) => {
        const newListReturn = listReturnCart.filter(s => s.code !== item.code);
        const totalReturnAmount = listReturnCart.reduce((total, item) => total + item.Amount, 0) - item.Amount;
        setSelectedReturnAmount(totalReturnAmount)
        setSelectedValues(prev => ({
            //Sử dụng trực tiếp value thay vì selectedAmount
            ...prev,
            2: totalReturnAmount           // Tiền phiếu trả
        }));
        setListReturnCart(newListReturn);
        showToast("Hủy phiếu trả hàng thành công",ENumToastType.SUCCESS)
    }

    const handleDeleteVoucher = (item) => {
        const newListVoucher = listVoucher.filter(s => s.code !== item.code);
        const totalVocherAmount = listVoucher.reduce((total, item) => total + item.Amount, 0) - item.Amount;
        setSelectedVoucherAmount(totalVocherAmount)
        setSelectedValues(prev => ({
            //Sử dụng trực tiếp value thay vì selectedAmount
            ...prev,
            1: totalVocherAmount           // Tiền phiếu trả
        }));
        setListVoucher(newListVoucher);
        showToast("Hủy phiếu trả hàng thành công",ENumToastType.SUCCESS)
    }

    const handleBack = () => {
        props.navigation.navigate(ENUM_SCREEN_NAME.SHOPPING_CART_SCREEN)
    }
    //#endregion

    //#region  API
    const GetReturnPaymentCart = async (cartData: MDetailCardModel,value) => {
        if(!Validator.hasValue(value)){
            showToast("Vui lòng nhập vào phiếu trả hàng",ENumToastType.WARNING)
            return
        }
        try {
            const result: MReponseModel = await APIGetReturnPaymentCart.fetchData(cartData)
            if (result) {
                if (result.ObjectReturn) {
                    setListReturnCart(prevList => {
                        const isAlreadyExists = prevList.some(item => item.code === result.ObjectReturn.code);
                        if (isAlreadyExists) {
                            setShowDialog(true)
                            setMessageDialog("Phiếu trả hàng đã tồn tại trong danh sách");
                            return prevList; // Return the original list without adding
                        } else {
                            // Calculate the total return amount
                            const totalReturnAmount = prevList.reduce((total, item) => total + item.Amount, 0) + result.ObjectReturn.Amount;
                    
                            if (APIGetReturnPaymentCart.loading == false) {
                                showToast("Lấy thành công Phiếu trả hàng", ENumToastType.SUCCESS)
                            }
                            
                            setSelectedReturnAmount(totalReturnAmount)
                            setSelectedValues(prev => ({
                                ...prev,
                                2: totalReturnAmount // tiền phiếu trả hàng
                            }));
                            
                            return [...prevList, result.ObjectReturn];
                        }
                    });
                    
                } else {
                    if (result.StatusCode && result.StatusCode != 0 || Validator.hasValue(result.ErrorString)) {
                        setShowDialog(true)
                        setMessageDialog(result.ErrorString);
                    } else {
                        showToast("Không tìm thấy thông tin")
                    }
                }
            }
        } catch (error) {
            setShowDialog(true)
            setMessageDialog(error);
        }
    }

    const GetVoucherPaymentCart = async (cartData:MDetailCardModel,value) => {
        if(!Validator.hasValue(value)){
            showToast("Vui lòng nhập vào phiếu mua hàng",ENumToastType.WARNING)
            return
        }
        try {
            const result: MReponseModel = await APIGetVoucherPaymentCart.fetchData(cartData)
            if(result){
                if(result.ObjectReturn){
                    setListVoucher(prevList => {
                        const isAlreadyExists = prevList.some(item => item.code === result.ObjectReturn.code);
                        if (isAlreadyExists) {
                            setShowDialog(true)
                            setMessageDialog("Phiếu mua hàng đã tồn tại trong danh sách");
                            return prevList; // Return the original list without adding
                        } else {
                            // Calculate the total return amount
                            const totalVoucherAmount = prevList.reduce((total, item) => total + item.Amount, 0) + result.ObjectReturn.Amount;
                    
                            if (APIGetVoucherPaymentCart.loading == false) {
                                showToast("Lấy thành công Phiếu mua hàng", ENumToastType.SUCCESS)
                            }
                            
                            setSelectedVoucherAmount(totalVoucherAmount)
                            setSelectedValues(prev => ({
                                ...prev,
                                1: totalVoucherAmount // tiền phiếu mua hàng
                            }));
                            
                            return [...prevList, result.ObjectReturn];
                        }
                    });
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

    const PaymentCart = async (cartData:MDetailCardModel) => {
        cartData.ReturnPaid = listReturnCart.reduce((acc, item) => {
            acc[item.ReturnNo] = item.Amount;
            return acc;
        }, {});

        cartData.VoucherPaid = listVoucher.reduce((acc, item) => {
            acc[item.DocumentNo] = item.Amount;
            return acc;
        }, {});

        cartData.CashPaid = selectedAmount
        cartData.CardPaid = selectedBankAmount
        if(selectedBankAmount > 0 && (!cartData.CardTransationNo || cartData.CardTransationNo != '')){
            showToast("Vui lòng nhập vào giao dịch thẻ", ENumToastType.WARNING)
            return 
        }
        const totalPaid = selectedAmount + selectedBankAmount + selectedReturnAmount + selectedVoucherAmount
        if(cartData.CartPayment > totalPaid){
            showToast("Số tiền ĐÃ trả nhỏ hơn số tiền PHẢI trả", ENumToastType.WARNING)
            return
        }

        try {
            const result: MReponseModel = await APIPaymentCart.fetchData(cartData)
            if(result){
                if(result.ObjectReturn){
                    if(APIPaymentCart.loading == false){
                        showToast("Thanh toán thành công",ENumToastType.SUCCESS)
                    }
                }
                else{
                    if(result.StatusCode && result.StatusCode != 0 || Validator.hasValue(result.ErrorString)){
                        setShowDialog(true)
                        setMessageDialog(result.ErrorString);
                    }else{
                        showToast("Đã xảy ra lỗi khi thanh toán")
                    }
                }
            }
        } catch (error) {
            setShowDialog(true)
            setMessageDialog(error);
        }
    }

    

    

    //#region Effect

      //loading
    useEffect(() => {
        setLoadingStates(prev => ({
            ...prev,
            GetReturnPaymentCart: APIGetReturnPaymentCart.loading,
            GetVoucherPaymentCart: APIGetVoucherPaymentCart.loading,
            PaymentCart: APIPaymentCart.loading,
        }));
    }, [APIGetReturnPaymentCart.loading, APIGetVoucherPaymentCart.loading,APIPaymentCart.loading,]);

    
    useEffect(() => {
       if(cart){
        setCartData(cart)
        // const shift = zustandMMKVStorage.getItem("ShiftOpen")
        // if (shift) {
        //     setShift(JSON.parse(shift.toString()));
        // }
       };

    },[cart])
    


    useEffect(() => {
        const keyboardShowListener = Keyboard.addListener(
            'keyboardDidShow',
            () => {
                setKeyboardVisible(true)
            }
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
                    <Text style={[styles.cartLabel]}>Tổng tiền PHẢI trả</Text>
                    <Text  style={[styles.cartLabel,{fontWeight:'bold'}]}>: {cartData.CartPayment.toLocaleString('en-US')}</Text>
                </View>
                {/* tự tính */}
                <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel]}>Tổng tiền ĐÃ trả</Text>
                    <Text  style={[styles.cartLabel,{fontWeight:'bold',color:palette.Light_Blue}]}>: {(selectedAmount + selectedBankAmount + selectedReturnAmount + selectedVoucherAmount).toLocaleString('en-US')}</Text>
                </View>
                <View style={styles.cartItem1}>
                    <Text style={[styles.cartLabel,{fontWeight:'bold',color:palette.Red_500}]}>CÒN LẠI</Text>
                    <Text  style={[styles.cartLabel,{fontWeight:'bold',color:palette.Red_500}]}>: { (cartData.CartPayment - (selectedAmount + selectedBankAmount + selectedReturnAmount + selectedVoucherAmount)).toLocaleString('en-US')} </Text>
                </View>

            </View>

           <View style={styles.product}>
            
           
           {/* view thanh toán tiền mặt */}
           <FormContainerAnimated show={actions[3].show}>
                <CCustomInput placeholder="Nhập số tiền" label="Tiền mặt khách trả"  isNumber={true} keyboardType="numeric"
                 selectTextOnFocus={true} isFocus={true} onChangeValue={(text) => {setSelectedAmount(Number(text))}}
                   onBlurValue={handleAmountButtonPress} value={selectedAmount.toLocaleString('en-US')}/>
                    <View style={{flexDirection:'row',gap:120}}>
                        <View style={styles.buttonContainer}>
                            {amounts.map((item) => (
                            <TouchableOpacity
                                key={item.key}
                                style={styles.amountButton}
                                onPress={() => handleAmountButtonPress(item.value)}
                            >
                                <Text style={styles.buttonText}>{item.key}.</Text>
                                <Text style={styles.buttonText}>{item.display}</Text>
                            </TouchableOpacity>
                            ))}
                        </View>
                        <View>
                            <TouchableOpacity style={styles.confirmButton} onPress={() => handleAmountButtonPress(cartData.CartPayment)}>
                                <Text style={styles.buttonTextDutien}>F10.</Text>
                                <Text style={styles.buttonTextDutien}>ĐỦ TIỀN</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
            </FormContainerAnimated>

        {/* View Quẹt thẻ */}
            <FormContainerAnimated show={actions[2].show}>
                        <CCustomInput  label="Số tiền quét thẻ" placeholder="Nhập số tiền"
                          isNumber={true} keyboardType="numeric" selectTextOnFocus={true} isFocus={true} 
                          onChangeValue={(text) => {setSelectedBankAmount(Number(text))}}
                          onBlurValue={handleBankAmount} value={selectedBankAmount.toLocaleString('en-US')}/>

                        <CCustomInput  label="Mã giao dịch thẻ"  placeholder="Nhập mã giao dịch" requestFocus={requestFocusCode}
                            onBlurValue={(value) => setCartData({...cartData,CardTransationNo:value})} />
            </FormContainerAnimated>

                
                        {/* View phiếu trả hàng */}
           
           
                <FormContainerAnimated show={actions[1].show}>
             <CCustomInput  label="Phiếu trả hàng"  placeholder="Nhập phiếu trả hàng"
                            selectTextOnFocus={true} isFocus={true}
                            onBlurValue={(value) => GetReturnPaymentCart({...cartData,DocumentNo: value},value)} />
            </FormContainerAnimated>

            {actions[1].show && listReturnCart.length > 0 &&  (
                <View> 
                            <CCustomSwipeList
                                height={300}
                                callBackDelete={handleDeleteReturn}
                                data={listReturnCart}
                                customTitleLeft={`Danh sách`}
                                showDialog={false}
                                customTitleRight={` `}
                                hasSearch={false}
                                showEditBtn={false}
                                customRenderItem={({item}) => (
                                    <View style={{  backgroundColor:'white',
                                    borderTopWidth:1,
                                    borderColor:'gray',
                                    
                                    }}>
                                        <Text style={{color:palette.DarkGreen,fontWeight:'bold'}}>{item?.ReturnNo}</Text>
                                        <Text style={{fontWeight:'bold',color:palette.Black}}>{item?.Amount.toLocaleString('en-US')}</Text>
                                    </View>
                                
                                )}
                            />
                               </View>
                        )}
         
              

                        {/* View phiếu mua hàng */}
        <FormContainerAnimated show={actions[0].show}>
            <CCustomInput  label="Phiếu mua hàng"  placeholder="Nhập phiếu mua hàng"
             selectTextOnFocus={true} isFocus={true}
             onBlurValue={(value) => GetVoucherPaymentCart({...cartData,DocumentNo: value},value)} />
        </FormContainerAnimated>

        {actions[0].show && listVoucher.length > 0 &&  (
                <View> 
                        <CCustomSwipeList
                                height={300}
                                callBackDelete={handleDeleteVoucher}
                                data={listVoucher}
                                customTitleLeft={`Danh sách`}
                                showDialog={false}
                                customTitleRight={` `}
                                hasSearch={false}
                                showEditBtn={false}
                                customRenderItem={({item}) => (
                                    <View style={{  backgroundColor:'white',
                                    borderTopWidth:1,
                                    borderColor:'gray',
                                    
                                    }}>
                                        <Text style={{color:palette.DarkGreen,fontWeight:'bold'}}>{item?.DocumentNo}</Text>
                                        <Text style={{fontWeight:'bold',color:palette.Black}}>{item?.Amount.toLocaleString('en-US')}</Text>
                                    </View>
                                
                                )}
                            />
                </View>
        )}


        

        </View> 

        <View style={{ alignItems: 'flex-end', paddingBottom: 10}}>
            
                {actions.map((action, index) => (
                <View key={action.id} style={styles.amountAction}>
                    <Text style={{
                        color: selectedActions.includes(action.id)
                            ? palette.DarkGreen 
                            : palette.Gray_600, 
                        fontSize: 16, 
                        fontWeight: 'bold', 
                        marginTop: 5
                    }}>
                        {selectedValues[action.id]
                            ? selectedValues[action.id].toLocaleString('en-US')
                            : originalValues[index]
                        }
                    </Text>
                    <TouchableOpacity onPress={() => handleActionPress(action.id)}>
                        <FontAwesomeIcon 
                            style={styles.icon} 
                            size={20} 
                            icon={action.icon} 
                            color={
                                selectedActions.includes(action.id)
                                    ? palette.DarkGreen
                                    : palette.Gray_600
                            } 
                        />
                    </TouchableOpacity>
                </View>
            ))}
           
        </View>

            
   

     <View style={styles.footer}>
        <FormContainerAnimated show={!isKeyboardVisible}>
           <View style={styles.btnArea}>
                <TouchableOpacity style={[styles.btnAction, styles.btnBack]} onPress={handleBack}>
                    <Text style={styles.textBtn}>QUAY VỀ</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnChooseContinue]} onPress={() => PaymentCart(cartData)} >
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
        backgroundColor:'white',
        
        marginTop:5,
        width: getWidth() - 170,
        height: getHeight() - 435,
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