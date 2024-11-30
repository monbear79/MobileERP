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
import { BackHandler, Dimensions, Image, Keyboard, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faList } from "@fortawesome/free-solid-svg-icons";
import SimpleCircleCheckbox from "../shared/components/CircleCheckbox";
import MCartDetail from "../shared/models/M-CardDetail.model";
import MProduct from "../shared/models/M-Product.model";
import FormContainerAnimated from "@/shared/components/C-FormContainerAnimated/FormContainerAnimated";


const getWidth = () => {
    return Dimensions.get('window').width;
}

const getHeight = () => {
    return Dimensions.get('window').height;
}


const SrcMarketPlaceReturnDetail: React.FC = ((props: any) => {

    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.MARKETPLACE_RETURNS_FUNCTION);
    const apiFunction = useApiFunction(functionCache);
    const [isKeyboardVisible, setKeyboardVisible] = useState(false);

    const [cartData, setCartData] = useState(new MCartDetail());
    const [cartDataReturn, setCartDataReturn] = useState(new MCartDetail());
    const [cartNo, setCartNo] = useState('')
    const [cartNew, setCartNew] = useState('')
    const [barcode, setBarcode] = useState('')
    const [isAdd, setIsAdd] = useState(false)
    // api call
    const APIGetReturnBill= apiFunction.GetReturnBill();
    const APIReturnProductInBill = apiFunction.ReturnProductInBill();
    const APIReturnSaveBill = apiFunction.ReturnSaveBill();
    const APIPrintReturnBill = apiFunction.PrintReturnBill();
     //loading
     const [loadingStates, setLoadingStates] = React.useState({
        GetReturnBill: false,
        ReturnSaveBill: false,
        ReturnProductInBill: false,
        PrintReturnBill: false,
    });
    //variable
    const {showToast} = useToast();

    //Dialog
    const [showDialog, setShowDialog] = useState(false)
    const [messageDialog, setMessageDialog] = useState('')

    const [isCheckedProduct, setIsCheckedProduct] = useState(true);
    const [isCheckedBill, setIsCheckedBill] = useState(false);
    const [selectCode, setSelectCode] = React.useState(false)
    const [requestFocusCode, setRequestFocusCode] = React.useState(false)

    //#region Effect
        //loading
        React.useEffect(() => {
            setLoadingStates(prev => ({
                ...prev,
                GetReturnBill: APIGetReturnBill.loading,
                ReturnProductInBill: APIReturnProductInBill.loading,
                ReturnSaveBill: APIReturnSaveBill.loading,
                PrintReturnBill: APIPrintReturnBill.loading
                
            }));
        }, [APIGetReturnBill.loading, APIReturnProductInBill.loading,
            APIReturnSaveBill.loading, APIPrintReturnBill.loading
        ]);

    useEffect(() => {
        if(Validator.hasValue(cartNo)){
            console.log('cart',cartNo)
            if(isCheckedProduct){
                GetReturnBill({...cartData,CartNo:cartNo})
            }
            if(isCheckedBill){
                GetReturnBill({...cartData,CartNo:cartNo,ReturnAllCart: true})
            }
        }
        if(barcode){
            const product = new MProduct();
            product.Barcode = barcode
            ReturnProductInBill({...cartData,LastItem:product})
        }
    },[cartNo,barcode])



    useEffect(() => {
        const cartCache = zustandMMKVStorage.getItem('CartOnPOS')
        const cartReturnCache = zustandMMKVStorage.getItem('CartReturn')
        if(cartCache){
            const cart: MCartDetail = JSON.parse(cartCache.toString())
            if(cart.ReturnAllCart == true){
                setIsCheckedBill(true)
                setIsCheckedProduct(false)
            }
            setCartData(cart)
        }
        if(cartReturnCache){
            setSelectCode(false)
            setRequestFocusCode(false)
            setCartDataReturn(JSON.parse(cartReturnCache.toString()))
        }
    },[])

    useEffect(() => {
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


    //#region Function

    //Xử lý click checkbox
   
    
    const handleCheckItem = (propName: 'product' | 'bill') => {
        if (propName === 'product') {
            setIsCheckedProduct(true);
            setIsCheckedBill(false);
        } else {
            setIsCheckedProduct(false); 
            setIsCheckedBill(true);
        }
    }

    const handleGetItemInput = (itemInput:string,prop) => {
        setSelectCode(false)
        setRequestFocusCode(false)
        if(prop == 'cartNo'){
            if(itemInput){
                setCartNo(itemInput)
            }else{
                showToast("Vui lòng nhập vào hóa đơn", ENumToastType.WARNING);
            }
        }else{
            if(itemInput){
                setBarcode(itemInput)
            }else{
                showToast("Vui lòng nhập vào barcode", ENumToastType.WARNING)
                
            
            }
        }
    }
   
    const handleAddnew = () => {
       setCartNew(cartData.CartNo)
       zustandMMKVStorage.removeItem('CartOnPOS');
       zustandMMKVStorage.removeItem('CartReturn');
       setCartData(new MCartDetail())
       setCartDataReturn(new MCartDetail())
       showToast("Tạo mới");
       setSelectCode(true);
       setRequestFocusCode(false)
       setCartNo('')
    }
    const handleSaveCartReturn = (cart:MCartDetail) => {
        if(Validator.hasValue(cart.CartNo) && Validator.hasListValue(cart.ListItems)){
            ReturnSaveBill(cart)
        }
    }
    const handleBack = () => {
        props.navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN)
        zustandMMKVStorage.removeItem('CartOnPOS');
        zustandMMKVStorage.removeItem('CartReturn');
        setCartData(new MCartDetail())
        setCartDataReturn(new MCartDetail())
    }

    const handleNavigateView = (screenName:string) => {
        props.navigation.navigate(screenName,cartData)
        cartData.IsSaveBill = cartDataReturn.ReturnNo || cartData.ReturnNo  ? true : false
        zustandMMKVStorage.setItem('CartOnPOS',JSON.stringify(cartData))
    }
    const handlePrintBill = (cart: MCartDetail) => {
        if(cart.Code != 0){
            PrintReturnBill(cart)
        }else{
            setShowDialog(true)
            setMessageDialog("Đã xảy ra lỗi khi in hóa đơn, Mã hóa đơn không hợp lệ !!! KHÔNG THỂ IN HÓA ĐƠN");
        }
    }
    




    
    //#endregion
    //#region  FUNCTION API

    const ReturnProductInBill = async (cart:MCartDetail) => {
        try {
            const result: MReponseModel = await APIReturnProductInBill.fetchData(cart)
            if(result){
                if(result.ObjectReturn){
                    setCartData(result.ObjectReturn)
                    setBarcode('')
                    if(APIReturnProductInBill.loading == false){
                        showToast("Lấy thông tin sản phẩm thành công",ENumToastType.SUCCESS)
                    }
                    setSelectCode(true)
                    setRequestFocusCode(true)
                    
                }
                else{
                    setSelectCode(true)
                    setRequestFocusCode(true)
                    if(result.StatusCode && result.StatusCode != 0 || Validator.hasValue(result.ErrorString)){
                        setShowDialog(true)
                        setMessageDialog(result.ErrorString);
                       
                    }else{
                        showToast("Đã xảy ra lỗi khi Lấy thông tin sản phẩm")
                    }
                }
            }
        } catch (error) {
            setShowDialog(true)
            setMessageDialog(error);
        }
    }

    const GetReturnBill = async (cart:MCartDetail) => {
        try {
            const result: MReponseModel = await APIGetReturnBill.fetchData(cart)
            if(result){
                if(result.ObjectReturn){
                    setCartData(result.ObjectReturn)
                    setCartNo('')
                    setBarcode('')
                    if(APIGetReturnBill.loading == false){
                        showToast("Lấy thông tin hóa đơn thành công",ENumToastType.SUCCESS)
                    }
                    setSelectCode(true)
                    setRequestFocusCode(true)
                    setIsAdd(false)
                }
                else{
                    setCartData(new MCartDetail())
                    if(result.StatusCode && result.StatusCode != 0 || Validator.hasValue(result.ErrorString)){
                        setShowDialog(true)
                        setMessageDialog(result.ErrorString);
                        setSelectCode(true)
                        setRequestFocusCode(true)
                    }else{
                        showToast("Đã xảy ra lỗi khi Lấy thông tin hóa đơn")
                    }
                }
            }
        } catch (error) {
            setShowDialog(true)
            setMessageDialog(error);
        }
    }
    const ReturnSaveBill = async (cart:MCartDetail) => {
        try {
            const result: MReponseModel = await APIReturnSaveBill.fetchData(cart)
            if(result){
                if(result.ObjectReturn){
                    if(APIReturnSaveBill.loading == false){
                        showToast("Lưu hóa đơn thành công",ENumToastType.SUCCESS)
                        result.ObjectReturn.IsSaveBill = true
                        setCartData(result.ObjectReturn);
                    }
                    
                }
                else{
                    if(result.StatusCode && result.StatusCode != 0 || Validator.hasValue(result.ErrorString)){
                        setShowDialog(true)
                        setMessageDialog(result.ErrorString);
                    }else{
                        showToast("Đã xảy ra lỗi khi Lưu hóa đơn")
                    }
                }
            }
        } catch (error) {
            setShowDialog(true)
            setMessageDialog(error);
        }
    }

    const PrintReturnBill = async (cart:MCartDetail) => {
        try {
            const result: MReponseModel = await APIPrintReturnBill.fetchData(cart)
            if(result){
                if(result.ObjectReturn){
                    if(APIPrintReturnBill.loading == false){
                        showToast("In hóa đơn thành công",ENumToastType.SUCCESS)
                    }
                    
                }
                else{
                    if(result.StatusCode && result.StatusCode != 0 || Validator.hasValue(result.ErrorString)){
                        setShowDialog(true)
                        setMessageDialog(result.ErrorString);
                    }else{
                        showToast("Đã xảy ra lỗi khi Lưu hóa đơn")
                    }
                }
            }
        } catch (error) {
            setShowDialog(true)
            setMessageDialog(error);
        }
    }


    //#endregion



    return (
        <View style={styles.container}>
            <CLoading loading={Object.values(loadingStates).some(loading => loading)} />
            <CDialog visible={showDialog} onClose={() => setShowDialog(false)} title={'Lỗi'} message={messageDialog} />
        
          {Validator.hasValue(cartData.CartNo) &&
            <View style={styles.table}>
                <ScrollView>
            {/* header */}
               <View style={{flexDirection:'row',borderBottomWidth:1,borderColor:palette.Gray_500}}>
                    <View style={{width:'50%'}}>
                        <Text style={[styles.label,{borderRightWidth:1,fontWeight:'bold',marginBottom:5}]}>Phiếu trả hàng</Text>
                        <Text style={[styles.label,{borderRightWidth:1,fontWeight:'bold',marginBottom:5}]}>Hóa đơn mua hàng</Text>
                    </View>
                    <View>
                        <Text style={[styles.label,{fontWeight:'bold',color:palette.DarkGreen,marginLeft:10}]}>{cartData.ReturnNo ? cartData.ReturnNo: cartDataReturn.ReturnNo}</Text>
                        <Text style={[styles.label,{fontWeight:'bold',color:palette.DarkGreen,marginLeft:10}]}>{cartData.CartNo}</Text>
                    </View>
               </View>
            {/* body */}
            <View style={{flexDirection:'row',paddingTop:10}}>
                    <View style={{width:'50%',borderRightWidth:1,borderColor:palette.Gray_500}}>
                        <Text style={[styles.label,{color:palette.Red_500,fontWeight:'bold'}]}>TỔNG TIỀN</Text>
                        <Text style={[styles.label,styles.labelAmout,{fontWeight:'bold'}]}>{cartData.CartPayment.toLocaleString('en-US')}</Text>
                        <Text style={styles.label}>Tổng cộng giá gốc</Text>
                        <Text style={[styles.label,styles.labelAmout,{fontWeight:'bold'}]}>{cartData.CartBaseAmount.toLocaleString('en-US')}</Text>
                        <Text style={styles.label}>Giảm giá bán lẻ</Text>
                        <Text style={[styles.label,styles.labelAmout]}>{cartData.CartDiscountAmount != 0 ? '- ' + cartData.CartDiscountAmount.toLocaleString('en-US') : 0}</Text>
                        <Text style={styles.label}>Tổng giá trị bán</Text>
                        <Text style={[styles.label,styles.labelAmout,{fontWeight:'bold'}]}>{cartData.CartAmount.toLocaleString('en-US')}</Text>
                        <Text style={styles.label}>Chiết khấu KHTT</Text>
                        <Text style={[styles.label,styles.labelAmout]}>{cartData.CartCardDiscount != 0 ? '- ' + cartData.CartCardDiscount.toLocaleString('en-US'):0}</Text>
                        <Text style={styles.label}>Giảm giá hóa đơn</Text>
                        <Text style={[styles.label,styles.labelAmout]}>{cartData.CartDiscountAllocation.toLocaleString('en-US')}</Text>
                        <Text style={styles.label}>Số lượng SP</Text>
                        <Text style={[styles.label,styles.labelAmout]}>{cartData.TotalQuantity.toLocaleString('en-US')}</Text>
                    </View>

                  
                        <View style={{width:'50%'}}>
                            <Text style={[styles.label,{fontWeight:'bold'}]}></Text>
                            <Text style={[styles.label,styles.labelAmout,{fontWeight:'bold',color:palette.Red_500}]}>
                                {cartDataReturn['isReturnCache'] ? cartDataReturn.ReturnPayment.toLocaleString('en-US') : cartData.ReturnPayment.toLocaleString('en-US')}
                            </Text>

                            <Text style={[styles.label,{fontWeight:'bold'}]}></Text>
                            <Text style={[styles.label,styles.labelAmout,{fontWeight:'bold'}]}>
                                { cartDataReturn['isReturnCache'] ? cartDataReturn.ReturnBaseAmount.toLocaleString('en-US') : cartData.ReturnBaseAmount.toLocaleString('en-US')}
                            </Text>

                            <Text style={[styles.label,{fontWeight:'bold'}]}></Text>
                            <Text style={[styles.label,styles.labelAmout]}>
                                { cartDataReturn['isReturnCache'] ?
                                 (cartDataReturn.ReturnDiscountAmount != 0 ?  '- '+cartDataReturn.ReturnDiscountAmount.toLocaleString('en-US'): 0) : 
                                 cartData.ReturnDiscountAmount != 0 ? '- '+cartData.ReturnDiscountAmount.toLocaleString('en-US') : 0 }
                            </Text>

                            <Text style={[styles.label,{fontWeight:'bold'}]}></Text>
                            <Text style={[styles.label,styles.labelAmout,{fontWeight:'bold'}]}>
                                {cartDataReturn['isReturnCache'] ? cartDataReturn.ReturnAmount.toLocaleString('en-US') : cartData.ReturnAmount.toLocaleString('en-US')}
                            </Text>

                            <Text style={[styles.label,{fontWeight:'bold'}]}></Text>
                            <Text style={[styles.label,styles.labelAmout]}>
                                { cartDataReturn['isReturnCache'] ? 
                                (cartDataReturn.ReturnCardDiscount != 0 ? '- '+cartDataReturn.ReturnCardDiscount.toLocaleString('en-US'):0) : 
                                (cartData.ReturnCardDiscount != 0 ? '- ' + cartData.ReturnCardDiscount.toLocaleString('en-US'): 0)}
                            </Text>

                            <Text style={[styles.label,{fontWeight:'bold'}]}></Text>
                            <Text style={[styles.label,styles.labelAmout]}>
                                {cartDataReturn['isReturnCache'] ? 
                                cartDataReturn.ReturnDiscountAllocation.toLocaleString('en-US') : cartData.ReturnDiscountAllocation.toLocaleString('en-US')}
                            </Text>

                            <Text style={[styles.label,{fontWeight:'bold'}]}></Text>
                            <Text style={[styles.label,styles.labelAmout]}>
                                { cartDataReturn['isReturnCache'] ? 
                                cartDataReturn.ReturnTotalQuantity.toLocaleString('en-US') :  cartData.ReturnTotalQuantity.toLocaleString('en-US')}    
                            </Text>
                        </View>
            </View>


          </ScrollView>
            </View>}
        <View style={styles.footer}>
            {Validator.hasValue(cartData.CartNo) && 
            (
            <View style={{paddingBottom:5}}>
                <View style={{flexDirection:'row',justifyContent:'space-between'}}>
                    <Text style={[styles.label,{color:'black',fontWeight:'bold'}]}>Sản phẩm trả gần nhất</Text>
                    <TouchableOpacity style={styles.buttonKH} onPress={() => handleNavigateView(ENUM_SCREEN_NAME.INVOICE_DETAIL_SCREEN)} >
                            <FontAwesomeIcon size={18} color={ Validator.hasValue(cartData.CartNo) ?palette.Light_Blue : palette.Gray_600} icon={faList} />
                            <Text style={[styles.label,{color: palette.Light_Blue, fontWeight:'500'}]}>Xem hóa đơn</Text>
                    </TouchableOpacity>
                </View>
            { cartData.LastItem && 
                <View style={styles.productItem2}>
                    <View style={{flexDirection:'row', 
                        alignItems:'center', 
                        gap:10, 
                        justifyContent:'space-between', 
                        
                        }}>
                        <Image
                            resizeMode="cover"
                            source={cartData.LastItem.ImageThumb ? { uri: cartData.LastItem.ImageThumb } : require('../../../assets/images/no-product.png')}
                            style={styles.imageProduct}
                        />
                        <Text>{cartData.LastItem.Barcode}  {cartData.LastItem.ProductName ?  `| ${cartData.LastItem.ProductName}` : '' }</Text>
                </View>
            </View>
            }

            </View>
           
        )}
            <View style={{flexDirection:'row',justifyContent:'space-between'}}>
                <Text style={[styles.label,{color:'black',fontWeight:'bold'}]}>Hình thức trả hàng</Text>
                <TouchableOpacity style={styles.buttonKH} disabled={!Validator.hasValue(cartData.CartNo)} onPress={() => handleNavigateView(ENUM_SCREEN_NAME.RETURN_INVOICE_LIST_SCREEN)}>
                        <FontAwesomeIcon size={18} color={ Validator.hasValue(cartData.CartNo) ?palette.Light_Blue : palette.Gray_600} icon={faList} />
                        <Text style={[styles.label,{color: Validator.hasValue(cartData.CartNo) ?palette.Light_Blue : palette.Gray_600, fontWeight:'500'}]}>Phiếu trả hàng</Text>
                </TouchableOpacity>
            </View>
            <View style={{flexDirection:'row',justifyContent:'flex-start', gap:50,paddingBottom:5}}>
                <TouchableOpacity onPress={() => handleCheckItem('product')} disabled={isCheckedBill && Validator.hasValue(cartData.CartNo)}>
                    <View style={{flexDirection:'row',gap:5,alignItems:'center'}}>
                        <SimpleCircleCheckbox
                            checked={isCheckedProduct}
                            onValueChange={() => handleCheckItem('product')}
                            color={palette.DarkGreen}
                            size={20}
                            disabled={isCheckedBill && Validator.hasValue(cartData.CartNo)}
                        />
                        <Text style={[styles.label,{color:palette.Gray_600,marginTop:5}]}>Trả sản phẩm</Text>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleCheckItem('bill')} disabled={isCheckedProduct && Validator.hasValue(cartData.CartNo)}>
                    <View style={{flexDirection:'row',gap:5,alignItems:'center'}}>
                        <SimpleCircleCheckbox
                            disabled={isCheckedProduct && Validator.hasValue(cartData.CartNo)}
                            checked={isCheckedBill}
                            onValueChange={() => handleCheckItem('bill')} 
                            color={palette.DarkGreen}
                            size={20}
                        />
                        <Text style={[styles.label,{color:palette.Gray_600,marginTop:5}]}>Trả hóa đơn</Text>
                    </View>
                </TouchableOpacity>
            </View>
            {  Validator.hasValue(cartData.CartNo) ?

                isCheckedProduct ? 
                <CCustomInput label="Quét sản phẩm trả" placeholder="Nhập mã sản phẩm"
                focusable={selectCode}  requestFocus={requestFocusCode} selectTextOnFocus={true} isFocus={true}
                onBlurValue={(value) => (cartDataReturn.ReturnNo || cartData.ReturnNo) ? false : handleGetItemInput(value,'barcode')} editable={(cartDataReturn.ReturnNo || cartData.ReturnNo) ? false : true}    showScanButton={true} value={barcode}/>  : ""
                : 
                <CCustomInput label="Hóa đơn mua hàng" placeholder="Nhập mã hóa đơn"
                focusable={selectCode}  requestFocus={requestFocusCode} selectTextOnFocus={true} isFocus={true}
                onBlurValue={(value) => handleGetItemInput(value,'cartNo')} value={cartNew}
                showScanButton={true}/>
                
            }

                <FormContainerAnimated show={!isKeyboardVisible}>
                    <View style={{width: '100%',flexDirection:'column',marginTop:10}}>
                        <View style={styles.btnArea}>
                                <TouchableOpacity style={[styles.btnAction, styles.btnCancel]} onPress={handleBack}>
                                    <Text style={styles.textBtn}>ĐÓNG</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.btnAction, styles.btnHandle, (cartData.IsSaveBill ||  cartDataReturn.IsSaveBill || cartDataReturn.ReturnNo) ? {} :  { pointerEvents: 'none', opacity: 0.7 }]} onPress={() => handlePrintBill(cartData)} >
                                    <Text style={styles.textBtn}>IN</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.btnAction, styles.btnCancel,]} onPress={handleAddnew}>
                                    <Text style={styles.textBtn}>TẠO MỚI</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.btnAction, styles.btnHandle, Validator.hasListValue(cartData.ListItems) && cartData.CartNo && !(cartData.IsSaveBill || cartDataReturn.IsSaveBill) ? {} : { pointerEvents: 'none', opacity: 0.7 }]} onPress={() => handleSaveCartReturn(cartData)}>
                                    <Text style={styles.textBtn}>LƯU</Text>
                                </TouchableOpacity>
                            </View>
                    </View>
                </FormContainerAnimated>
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
        paddingBottom:10,
    },
    grid:{
      
    },
    table:{
        height: getHeight() - 310
    },
    label:{
        color:'black',
        fontSize:14,
        // marginBottom:5,
        borderColor:palette.DarkGreen,
       
    },
    labelAmout:{
        textAlign:'right',
        marginRight:15,
        color:palette.Gray_900
    },
    productItem2:{
        width:getWidth() - 100
    },
    imageProduct:{
        // flex: 1,
      width:50,
      height:50
        // width: 400,
        // objectFit: 'contain'
    },
    buttonKH:{
        flexDirection: 'row',
        gap:10,
        textAlign:'center',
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
       flexDirection:'row',
       justifyContent:'space-between',
       
    },
    btnAction: {
        backgroundColor: palette.DarkGreen,
        padding: 7,
        borderRadius: 5,
        
    },
    btnCancel: {
        width:'24%'
    },
    btnHandle:{
         width:'24%'
    },
    textBtn: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },
    
});


export default SrcMarketPlaceReturnDetail
