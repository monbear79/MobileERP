import { BackHandler, Button, Dimensions, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react'
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome"
import { palette } from "@/theme/themes"
import { faList } from "@fortawesome/free-solid-svg-icons"
import { NavigationProp, useNavigation, useRoute } from "@react-navigation/native"
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum"
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput"
import styles from "./ProductListCreatorDetailStyles"
import CCustomDatePicker from "@/shared/components/C-CustomDatePicker/CCustomDatePicker"
import { zustandMMKVStorage } from "@/shared/utils/storage"
import MReponseModel from "@/shared/models/M-Reponse.model"
import { MMobileProductModel } from "../shared/models/M-MobileProduct.model"
import { useToast } from "@/shared/contexts/toast.context"
import CLoading from "@/shared/components/C-Loading/C-Loading"
import { ENumToastType } from "@/shared/enum/toast-type.enum"
import CDialog from "@/shared/components/C-Dialog/C-Dialog"
import MFunctionModuleModel from "@/screens/Dashborad/shared/models/M-FunctionModule.model"
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum"
import useApiFunction from "@/shared/services/hooks/useApiFunction"
import useSound from "@/shared/services/hooks/useSound"


const SrcProductListCreatorDetail: React.FC = (props: any) => {
    //#region Varible
    const navigation: NavigationProp<{ [key: string]: any }> = useNavigation();
    const [isLoading, setIsLoading] = React.useState(false)
    const Toast = useToast()

    const token = zustandMMKVStorage.getItem('token');
    const [barcode, setBarcode] = React.useState('')
    const [product, setProduct] = React.useState<MMobileProductModel>(new MMobileProductModel())
    const [resetDate, setResetDate] = React.useState(false)
    const route = useRoute();
    const [IMEI, setIMEI] = React.useState('')
    const data = route.params
    const [isFocusBarcode, setIsFocusBarcode] = React.useState(false)

    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('')



    const handleNavigationToListChecked = () => {
        navigation.navigate(ENUM_SCREEN_NAME.PRODUCT_LIST_CREATOR_LIST_SCREEN)
    }

    //api service
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.PRODUCT_LIST_CREATOR_FUNCTION);
    const apiFunction = useApiFunction(functionCache);

    //API
    const APIGetMobileProduct = apiFunction.GetMobileProduct(barcode)
    const APIGUpdateMobileProduct = apiFunction.GetListUpdate(product)

    
  //sound
  const { handleSound } = useSound();

    //#region API
    // const APIGetMobileProduct = async (barcode: string) => {
    //     setIsLoading(true)

    //     //TEST 
    //     const urlAPI: string = await getLinkAPI("GetMobileProduct")
    //     try {
    //         const response = await fetch(urlAPI, {
    //             method: 'POST',
    //             headers: {
    //                 'Content-Type': 'application/json',
    //                 'Authorization': `Bearer ${token}`,
    //             },
    //             body: JSON.stringify(
    //                 barcode
    //             ),
    //         });
    //         const jsonData: MReponseModel = await response.json();
    //         console.log(jsonData)
    //         const dataReturn: MMobileProductModel = jsonData.ObjectReturn
    //         if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
    //             if (!dataReturn.IME) {
    //                 dataReturn.IME = IMEI
    //             }
    //             if (dataReturn.Quantity <= 0) {
    //                 dataReturn.Quantity = 1
    //             }
    //             setProduct(dataReturn)
    //             Toast.showToast('Lấy thông tin sản phẩm thành công', ENumToastType.SUCCESS);
    //         } else {
    //             handleClearForm()
    //             Toast.showToast(jsonData.ErrorString, ENumToastType.WARNING)
    //         }
    //         setIsLoading(false)
    //     } catch(error) {
    //         setShowDialog(true)
    //         setMessageDialog(error)
    //         setIsLoading(false)
    //     }
    // }

    // const APIGUpdateMobileProduct = async (product: MMobileProductModel) => {
    //     setIsLoading(true)
    //     const urlAPI: string = await getLinkAPI("GetListUpdate")
    //     try {
    //         const response = await fetch(urlAPI, {
    //             method: 'POST',
    //             headers: {
    //                 'Content-Type': 'application/json',
    //                 'Authorization': `Bearer ${token}`,
    //             },
    //             body: JSON.stringify(
    //                 product
    //             ),
    //         });

    //         const jsonData: MReponseModel = await response.json();

    //         if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
    //             Toast.showToast("Cập nhật thành công", ENumToastType.SUCCESS)
    //             handleClearForm()
    //         } else {
    //             Toast.showToast(jsonData.ErrorString, ENumToastType.WARNING)
    //         }
    //         setIsLoading(false)
    //     } catch (error) {
    //         setShowDialog(true)
    //         setMessageDialog(error)
    //         setIsLoading(false)
    //     }
    // }

    //#region Logic
    /**
     * Get barcode
     * @param data 
     */
    const handleGetBarCode = (data: string) => {
        setIsFocusBarcode(false)
        if (!data) {
            setBarcode('')
            handleClearForm()
        }
        setBarcode(data)
    }

    /**
     * back navigation
     */
    const handleBack = () => {
        navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN)
    }

    /**
     * Event update
     */
    const handleUpdateProductList = () => {
        if (product?.Barcode) {
            APIGUpdateMobileProduct.fetchData()
        } else {
            Toast.showToast("Không tìm thấy thông tin cập nhật", ENumToastType.WARNING)
        }
    }

    /**
     * Clear form
     */
    const handleClearForm = () => {
        setBarcode('')
        setProduct(null)
        setResetDate(prev => !prev)
    }

    // Hàm để cập nhật giá trị của các trường trong product
    const handleInputChange = (field, value) => {
        setProduct(prevProduct => ({
            ...prevProduct,
            [field]: value,
        }));
    };

    const handleCloseDialog = () => {
        setShowDialog(false); // Đóng modal
    };

    //#region UseEffect
    React.useEffect(() => {
        if (barcode && !product.Code) {
            APIGetMobileProduct.fetchData()
        }
    }, [barcode])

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

    React.useEffect(() => {
        const imei = zustandMMKVStorage.getItem("IMEI")
        if (imei) {
            setIMEI(JSON.parse(imei.toString()))
        }

    }, [])

    React.useEffect(() => {
        if (functionCache) {
            const data = JSON.parse(functionCache.toString())
        }
    }, [])


    React.useEffect(() => {
        handleClearForm()
        const unsubscribe = navigation.addListener('focus', async () => {
            try {
                const productFromStorage = await zustandMMKVStorage.getItem('ItemProductListCreator');
                if (productFromStorage) {
                    const parsedProduct: MMobileProductModel = JSON.parse(productFromStorage);
                    setProduct(parsedProduct)
                    zustandMMKVStorage.removeItem('ItemProductListCreator')
                }
            } catch (error) {
                console.error("Error fetching or parsing product data: ", error);
                setProduct(null);
            }
        });

        return unsubscribe;
    }, [navigation]);

    React.useEffect(() => {
        if (APIGetMobileProduct.error) {
            setMessageDialog(APIGetMobileProduct.error)
            setShowDialog(true)
            return
        }

        if (APIGUpdateMobileProduct.error) {
            setMessageDialog(APIGUpdateMobileProduct.error)
            setShowDialog(true)
            return
        }


        if (APIGetMobileProduct.data) {
            const jsonData = APIGetMobileProduct.data
            const dataReturn: MMobileProductModel = jsonData.ObjectReturn
            if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
                if (!dataReturn.IME) {
                    dataReturn.IME = IMEI
                }
                if (dataReturn.Quantity <= 0) {
                    dataReturn.Quantity = 1
                }
                setProduct(dataReturn)
                Toast.showToast('Lấy thông tin sản phẩm thành công', ENumToastType.SUCCESS);
                handleSound('success')
            } else {
                // handleClearForm()
                Toast.showToast(jsonData.ErrorString, ENumToastType.WARNING)
                setIsFocusBarcode(true)
                setProduct(null)
                setResetDate(prev => !prev)
                handleSound('error')
            }
        }

      
    }, [APIGetMobileProduct.data, APIGetMobileProduct.error, APIGUpdateMobileProduct.error])

    React.useEffect(() => {
        if (APIGUpdateMobileProduct.data) {
            const jsonData: MReponseModel = APIGUpdateMobileProduct.data
            if (jsonData.StatusCode == 0 && !jsonData.ErrorString) {
                Toast.showToast("Cập nhật thành công", ENumToastType.SUCCESS)
                handleClearForm()
                setBarcode('')
                // handleSound('success')
            } else {
                Toast.showToast(jsonData.ErrorString, ENumToastType.WARNING)
                // handleSound('error')
            }
        }
    }, [APIGUpdateMobileProduct.data])

    

    //#region  loading
    React.useEffect(() => {
        const loadingStates = [
            APIGetMobileProduct.loading,
            APIGUpdateMobileProduct.loading,
        ];

        setIsLoading(loadingStates.some(loading => loading));
    }, [APIGetMobileProduct.loading, APIGUpdateMobileProduct.loading]);
    return (
        <ScrollView>
            <CLoading loading={isLoading} />
            <CDialog visible={showDialog} onClose={handleCloseDialog} title={'Lỗi Server'} message={messageDialog} />
            <View style={styles.container}>
                <View >
                    <TouchableOpacity onPress={() => handleNavigationToListChecked()} style={styles.head}>
                        <FontAwesomeIcon size={15} color={palette.Light_Blue} icon={faList} />
                        <Text style={styles.textHead}>Danh sách sản phẩm đã quét</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.body}>
                    <View style={styles.area}>
                        <CCustomInput onChangeValue={(value) => handleInputChange('Location', value)} value={product?.Location} titleLockChecked='Khóa nhập vị trí quét' showLockChecked={true} height={40} label="Vị trí quét" />
                    </View>

                    <View style={[styles.area, styles.productIDArea]}>
                        <View style={styles.inputIdProduct}>
                            <CCustomInput        
                                selectTextOnFocus={true} 
                                requestFocus={isFocusBarcode} 
                                isFocus={true} value={product?.Barcode ? product?.Barcode : barcode} 
                                onBlurValue={handleGetBarCode} height={40} label="Nhập mã sản phẩm (F3)" 
                                showSoftInputOnFocus={false}
                                showScanButton={true} />
                            <View style={[styles.area, styles.nameProductArea]}>
                                <Text style={styles.textProduct}>Tên sản phẩm</Text>
                                <Text numberOfLines={2} style={styles.textProduct}>
                                    {product?.ProductName}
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
                        <CCustomInput 
                        isNumber={true} onChangeValue={(value) => handleInputChange('Quantity', value)}
                         value={product?.Quantity > 0 ? product?.Quantity.toString() : '1'} keyboardType="numeric"
                          titleLockChecked='Khóa nhập số lượng' showLockChecked={true} height={40} label="Số lượng (F4)" showScanButton={false} />
                    </View>

                    <View style={styles.area}>
                        <CCustomDatePicker resetDate={resetDate} onChangeValue={(value) => handleInputChange('ExpiredDate', value)} initialDate={product?.ExpiredDate ? new Date(product.ExpiredDate) : undefined} label="Date sản phẩm" titleLockChecked="Khóa nhập date" showLockChecked={true} />
                    </View>

                    <View style={styles.area}>
                        <CCustomInput onChangeValue={(value) => handleInputChange('Remark', value)} value={product?.Remark} titleLockChecked='Khóa nhập ghi chú' showLockChecked={true} height={40} label="Ghi chú" />
                    </View>
                </View>

                {/* Các nút Action */}
                <View style={styles.btnArea}>
                    <TouchableOpacity onPress={handleBack} style={[styles.btnAction, styles.btnClose]}>
                        <Text style={styles.textBtn}>ĐÓNG</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleClearForm()} style={[styles.btnAction, styles.btnClose]}>
                        <Text style={styles.textBtn}>ĐẶT LẠI</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleUpdateProductList()} style={[styles.btnAction, styles.btnUpdate, product?.Barcode ? {} : { opacity: 0.8, pointerEvents: 'none' }]}>
                        <Text style={styles.textBtn}>CẬP NHẬT</Text>
                    </TouchableOpacity>


                </View>
            </View>
        </ScrollView>

    )
}
export default SrcProductListCreatorDetail