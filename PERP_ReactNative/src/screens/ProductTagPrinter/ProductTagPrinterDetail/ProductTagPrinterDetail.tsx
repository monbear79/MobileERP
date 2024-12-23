import { BackHandler, Image, ScrollView, Text, TouchableOpacity, View } from "react-native"
import * as React from 'react'
import styles from "./ProductTagPrinterDetailStyles"
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome"
import { palette } from "@/theme/themes"
import { faList } from "@fortawesome/free-solid-svg-icons"
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput"
import MMobileProduct from "../shared/models/M-MobileProduct.model"
import { useToast } from "@/shared/contexts/toast.context"
import { ENumToastType } from "@/shared/enum/toast-type.enum"
import CLoading from "@/shared/components/C-Loading/C-Loading"
import Validator from "@/shared/utils/dataValidate"
import { zustandMMKVStorage } from "@/shared/utils/storage"
import CDialog from "@/shared/components/C-Dialog/C-Dialog"
import useApiFunction from "@/shared/services/hooks/useApiFunction"
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum"
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum"
import { NavigationProp, useNavigation } from "@react-navigation/native"
import useSound from "@/shared/services/hooks/useSound"



const SrcProductTagPrinterDetail: React.FC<{ navigation: any; route: any }> = ({route }) => {
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation()
    const [barcode, setBarcode] = React.useState("");
    const productDefault = {...new MMobileProduct(), Quantity: 1}
    const [product, setProduct] = React.useState(productDefault);
    const [loadingStates, setLoadingStates] = React.useState({
        getMobileProduct: false,
        getPrintUpdate: false
    });
    const [isFocusBarcode, setIsFocusBarcode] = React.useState(false)
    //imei
    const ImeiCache = zustandMMKVStorage.getItem("IMEI")
    const [imei, setImei] = React.useState(null);

    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('')

    //api service
    
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.PRODUCT_TAG_PRINTER_FUNCTION);
    const apiFunction = useApiFunction(functionCache);
 
    // api call
    const APIGetMobileProduct = apiFunction.GetMobileProduct(barcode);
    const APIGetPrintUpdate = apiFunction.GetPrintUpdate(product);
    
    //route
    const dataList = route.params.data

    //toasy
    const { showToast } = useToast();

    //sound
    const { handleSound } = useSound();

    //#region useFffect
    //loading
    React.useEffect(() => {
        setLoadingStates(prev => ({
            ...prev,
            getMobileProduct: APIGetMobileProduct.loading,
            getPrintUpdate: APIGetPrintUpdate.loading
        }));
    }, [APIGetMobileProduct.loading, APIGetPrintUpdate.loading]);


   //lỗi server
    React.useEffect(() => {
        if(APIGetMobileProduct.error){
            setShowDialog(true)
            setMessageDialog(`Đã xảy ra lỗi khi lấy dữ liệu: ${APIGetMobileProduct.error}`)
            handleSound('error')
        }
        if(APIGetPrintUpdate.error){
            setShowDialog(true)
            setMessageDialog(`Đã xảy ra lỗi khi Cập nhật sản phẩm: ${APIGetPrintUpdate.error}`)
            // handleSound('error')
        }
    }, [APIGetMobileProduct.error,APIGetPrintUpdate.error])

    //Gọi API lấy barcode khi có value
    React.useEffect(() => {
        if(dataList){
            const productList:MMobileProduct = dataList
            setProduct({...productList,IME: JSON.parse(imei)})
        }
    }, [dataList])

    React.useEffect(() => {
        if(barcode){
            APIGetMobileProduct.fetchData();
        }
        if(ImeiCache){
            setImei(JSON.parse(ImeiCache.toString()))
        }
    }, [barcode,ImeiCache])
    

    // Xử lí data trả về từ APIGetMobileProduct
    React.useEffect(() => {
        if(APIGetMobileProduct.data){
            if(APIGetMobileProduct.data.ObjectReturn){
                setProduct({...APIGetMobileProduct.data.ObjectReturn, Quantity: 1, IME: imei});
                showToast("Tìm sản phẩm thành công",ENumToastType.SUCCESS)
                handleSound('success')
            }else{
                const newProduct = new MMobileProduct()
                //set lại value đã nhập cho trường hợp cập nhật
                setProduct({...newProduct, Barcode: barcode, Quantity: 1,})
                showToast(`không tìm thấy sản phẩm: ${APIGetMobileProduct.data.ErrorString}`,ENumToastType.ERROR)
                setIsFocusBarcode(true)
                handleSound('error')
            }
        }
    }, [APIGetMobileProduct.data]);


    // API Cập nhật thông tin sản phẩm in tem
    React.useEffect(() => {
        
        if(APIGetPrintUpdate.data){
            if(APIGetPrintUpdate.data.ObjectReturn || APIGetPrintUpdate.data.ObjectReturn == 0){
                showToast("Cập nhật sản phẩm thành công",ENumToastType.SUCCESS)
                setProduct(productDefault)
                // handleSound('success')
            }else{
                //show dialog
                setShowDialog(true)
                setMessageDialog(`Đã xảy ra lỗi khi cập nhật sản phẩm: ${APIGetPrintUpdate.data.ErrorString}`)
                // handleSound('error')
            }
        }
    }, [APIGetPrintUpdate.data]);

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

    //unsubcribe 
    // React.useEffect(() => {
    //     const unsubscribe = navigation.addListener('blur', () => {
    //         // Khi rời khỏi màn hình này
    //         navigation.removeListener('focus');
    //         // Reset state về giá trị ban đầu
    //         setProduct(new MMobileProduct());
    //     });
    
    //     return unsubscribe;
    // }, [navigation]);

    // useFocusEffect(
    //     React.useCallback(() => {
    //         // Code chạy khi màn hình được focus
            
    //         return () => {
    //             // Code này sẽ chạy khi rời khỏi màn hình (blur)
    //             setProduct(new MMobileProduct());
    //         };
    //     }, [])
    // );

    //#endregion


   
//#region function
   const handleGetBarcode = (barcode:string) => {
        setIsFocusBarcode(false)
        if(Validator.hasValue(barcode)){
            setBarcode(barcode)
        }else{
            setProduct(productDefault)
        }
    }

    const handleGetProductValue = (value: any, fieldName: string) => {
        setProduct(prev => ({
            ...prev,
            IME: imei,
            [fieldName]: value
        }));
    }

    const handleUpdateProduct = (product: MMobileProduct) => {
        if(!Validator.hasValue(product.Barcode)){
            showToast("Bạn chưa nhập vào Barcode",ENumToastType.WARNING)
        }else if(!Validator.hasValue(product.Quantity)){
            showToast("Bạn chưa nhập vào Số lượng",ENumToastType.WARNING)
        }else if(!Validator.hasValue(product.ProductID)){
            showToast("Mã sản phẩm không đúng",ENumToastType.WARNING)
        }else{
            APIGetPrintUpdate.fetchData();
        }
    }

   const handleNavigationToListChecked = () => {
    navigation.navigate(ENUM_SCREEN_NAME.PRODUCT_TAG_PRINTER_LIST_SCREEN)
   }

   const handleBack = () => {
    navigation.goBack();
   }
   const handleCloseDialog = () => {
    setShowDialog(false); // Đóng modal
  };

    //#endregion

    return(
        <ScrollView>
      <CLoading loading={Object.values(loadingStates).some(loading => loading)} />
      <CDialog visible={showDialog} onClose={handleCloseDialog} title={'Lỗi Server'} message={messageDialog} />
      <View style={styles.container}>
             <View >
                <TouchableOpacity onPress={() => handleNavigationToListChecked()} style={styles.head}>
                    <FontAwesomeIcon size={15} color={palette.Light_Blue} icon={faList}/>
                    <Text style={styles.textHead}>Danh sách sản phẩm đã quét</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.body}>
                <View style={styles.area}>
                    <CCustomInput  titleLockChecked='Khóa nhập vị trí quét' showLockChecked={true} height={40} label="Vị trí quét"
                    onBlurValue={(value) => handleGetProductValue(value, 'Location')}
                    value={product.Location}
                    />
                </View>

                <View style={[styles.area, styles.productIDArea]}>
                    <View style={styles.inputIdProduct}>
                        <CCustomInput 
                                selectTextOnFocus={true} 
                                requestFocus={isFocusBarcode}
                                height={35}
                                isFocus={true}
                                label="Nhập mã sản phẩm (F3)"
                                showScanButton={true}
                                onBlurValue={handleGetBarcode}
                                value={product.Barcode}
                                showSoftInputOnFocus={false}
                        />
                        <View style={[styles.area, styles.nameProductArea]}>
                   <Text style={styles.textProduct}>Tên sản phẩm</Text>
                   <Text numberOfLines={2} style={styles.textProduct}>
                    {product ? product.ProductName : ""}
                   </Text>
                </View>
                    </View>
                    <View>
                    <Image
                        resizeMode="contain"
                        source={product?.ImageURL ? { uri: product.ImageURL } : require('../../../assets/images/no-product.png')}
                        style={styles.imageProduct}
                    />
                    </View>
                </View>

             

                <View style={styles.area}>
                    <CCustomInput titleLockChecked='Khóa nhập số lượng' showLockChecked={true} height={40} label="Số lượng (F4)"
                    onBlurValue={(value) => handleGetProductValue(Number(value), 'Quantity')}
                    isNumber={true}
                    keyboardType="numeric"
                    value={product.Quantity}
                    />
                </View>
            </View>

            {/* Các nút Action */}
            <View style={styles.btnArea}>
              
                <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction, styles.btnClose]}>
                    <Text style={styles.textBtn}>ĐÓNG</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnUpdate, product.Barcode && product.Quantity > 0 &&  product.ProductID  ? {} : { pointerEvents: 'none', opacity: 0.7 }]} 
                onPress={() => handleUpdateProduct(product)}>
                    <Text style={styles.textBtn}>CẬP NHẬT</Text>
                </TouchableOpacity>
            </View>
        </View>
        </ScrollView>
  
    )
}
export default SrcProductTagPrinterDetail