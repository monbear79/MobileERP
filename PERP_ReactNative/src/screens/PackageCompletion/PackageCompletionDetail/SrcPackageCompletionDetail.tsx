import { Alert, BackHandler, Keyboard, ScrollView, Text, TouchableOpacity, View } from "react-native"
import * as React from 'react';
import styles from "./SrcPackageCompletionDetailStyles";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";

import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import MPackedOrder from "../shared/models/M-PackedOrder.model";
import { useToast } from "@/shared/contexts/toast.context";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import Validator from "@/shared/utils/dataValidate";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { faPrint } from "@fortawesome/free-solid-svg-icons";
import { s } from "@/shared/utils/responsive";
import useSound from "@/shared/services/hooks/useSound";
import MReponseModel from "@/shared/models/M-Reponse.model";

const SrcPackageCompletion: React.FC = (props: any) => {

    const [cartNo, setCartNo] = React.useState("");
    const defaultOrder = new MPackedOrder();
    const [order, setOrder] = React.useState(defaultOrder);
    const [codeOrder, setCodeOrder] = React.useState<string>("");
    const [statusCode, setStatusCode] = React.useState(-1);
    const [codePrinter, setCodePrinter] = React.useState('');
    const [isEditInput, setIsEditInput] = React.useState(false)
    const [selectCode, setSelectCode] = React.useState(false)
    const [requestFocusCode, setRequestFocusCode] = React.useState(false)
    const [requestFocusPrintCode, setRequestFocusPrintCode] = React.useState(false)
    
    const code = zustandMMKVStorage.getItem('PrinterCode')
    const initialFocus = !code;

    const [requestOpen, setRequestOpen ] = React.useState(false)

    const [loadingStates, setLoadingStates] = React.useState({
        GetOrder: false,
        FinishPacking: false,
        PrintLabel:false
    });
    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [showDialogUpdate, setShowDialogUpdate] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('')
    const [titleDialog, setTitleDialog] = React.useState('')
    //toast
    const { showToast } = useToast();

    const {handleSound} = useSound();
    //api service
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.PACKAGE_COMPLETION_FUNCTION);
    const apiFunction = useApiFunction(functionCache);
    // api call
    const APIGetOrder = apiFunction.GetOrder2(cartNo);
    const APIFinishPacking = apiFunction.FinishPacking(order);
    const APIPrintLabelAgain = apiFunction.PrintLabelAgain();



    //#region hooks

    //loading
    React.useEffect(() => {
        setLoadingStates(prev => ({
            ...prev,
            getMobileProduct: APIGetOrder.loading,
            getPrintUpdate: APIFinishPacking.loading,
            getPrintLabel: APIPrintLabelAgain.loading
        }));
    }, [APIGetOrder.loading, APIFinishPacking.loading, APIPrintLabelAgain.loading]);

    //lỗi server
    React.useEffect(() => {
        if (APIGetOrder.error) {
            setShowDialog(true)
            setMessageDialog(`Đã xảy ra lỗi khi lấy dữ liệu: ${APIGetOrder.error}`)
            setTitleDialog("Lỗi Server")
            handleSound('error')
            setRequestFocusCode(true);
            setIsEditInput(false)
            setCodeOrder('');
        }
        if (APIFinishPacking.error) {
            
            // setOrder(defaultOrder)
            // setCodeOrder(null)
            // setStatusCode(-1)

            //message
            setShowDialogUpdate(true)
            setTitleDialog("Lỗi Server")
            setMessageDialog(`Đã xảy ra lỗi khi Hoàn tất đóng gói: ${APIFinishPacking.error}`)
        }
        if (APIPrintLabelAgain.error) {
            setShowDialogUpdate(true)
            setMessageDialog(`Đã xảy ra lỗi khi In Vận Đơn: ${APIPrintLabelAgain.error}`)
            setTitleDialog("Lỗi Server")
        }
        // setOrder({...defaultOrder})
        // setSelectCode(true)
       
    }, [APIGetOrder.error, APIFinishPacking.error,APIPrintLabelAgain.error])

    //Init UI
   

    //Lấy đơn hàng
    React.useEffect(() => {
        if (APIGetOrder.data) {
            if (APIGetOrder.data.ObjectReturn) {
                if (APIGetOrder.data.StatusCode == 0) {
                    setOrder({...APIGetOrder.data.ObjectReturn,NoOfPackage: 1});
                    showToast("Tìm đơn hàng thành công", ENumToastType.SUCCESS)
                    setIsEditInput(true)
                } else if (APIGetOrder.data.StatusCode == 1) {
                    setOrder(APIGetOrder.data.ObjectReturn);
                    setMessageDialog("Đơn hàng đã hoàn tất")
                    setShowDialog(true)
                    setTitleDialog("Hoàn tất")
                    setRequestFocusCode(true)
                    // setSelectCode(true)
   
                }
                handleSound('success')
                setStatusCode(APIGetOrder.data.StatusCode)
                setCodeOrder(cartNo)
        

            } else {
                //set lại value đã nhập cho trường hợp cập nhật
                setShowDialog(true)
                setTitleDialog("Lỗi Server")
                setMessageDialog(`không tìm thấy đơn hàng: ${APIGetOrder.data.ErrorString}`)
                handleSound('error')
                setOrder({ ...defaultOrder, CartNo: cartNo })
            }
        }
    }, [APIGetOrder.data]);

    // Hoàn tất đơn hàng
    React.useEffect(() => {
        // console.log(APIFinishPacking.data)
        if (APIFinishPacking.data) {
            if (APIFinishPacking.data.ObjectReturn || APIFinishPacking.data.ObjectReturn == 0) {
                showToast("Hoàn tất đóng gói thành công", ENumToastType.SUCCESS)
                setOrder(defaultOrder)
                setIsEditInput(false)
            } else {
                //show dialog
                setShowDialogUpdate(true)
                setTitleDialog("Lỗi Server")
                setMessageDialog(`Đã xảy ra lỗi khi Hoàn tất đóng gói: ${APIFinishPacking.data.ErrorString}`)
            }
        }

        // if(APIFinishPacking.data){
        //     showToast("Hoàn tất đóng gói thành công",ENumToastType.SUCCESS)
        //     setOrder(defaultOrder)
        // }else{
        //     setShowDialog(true)
        //     setMessageDialog(`Đã xảy ra lỗi khi Hoàn tất đóng gói`)
        // }
    }, [APIFinishPacking.data]);

    // back navigate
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
        const code = zustandMMKVStorage.getItem('PrinterCode')
        if(code){
            const parseCode = JSON.parse(code.toString())
            setCodePrinter(parseCode)
        }
        else{
           
            setTitleDialog("Thông báo")
            setShowDialog(true)
            setMessageDialog("Mã máy in không hợp lệ. Vui lòng quét lại mã QR")
        }
    },[])

    //#endregion

    //#region  function
    const handleCartNo = async (cartNo: string) => {
        setSelectCode(false)
        setRequestFocusCode(false)
        if (Validator.hasValue(cartNo)) {
            setCartNo(cartNo)
            await APIGetOrder.fetchData(cartNo);
        } else {
            setCartNo(cartNo)
            setOrder(defaultOrder)
            setCodeOrder(null)
            setStatusCode(-1)
            showToast("Vui lòng nhập vào mã đơn hàng")
        }
    }

    const handleGetOrderPacked = (value: any, fieldName: string) => {
        setOrder(prev => ({
            ...prev,
            [fieldName]: value
        }));
    }

    const handleUpdateOrderPacked = (orderPacked: MPackedOrder) => {
        // if(!Validator.hasValue(orderPacked.CartNo)){
        //     showToast("Bạn chưa nhập vào Đơn hàng",ENumToastType.WARNING)
        // }else if(!Validator.hasValue(orderPacked.NoOfPackage)){
        //     showToast("Bạn chưa nhập vào Số kiện hàng",ENumToastType.WARNING)
        // }else if(!Validator.hasValue(orderPacked.WeightReal)){
        //     showToast("Bạn chưa nhập vào Cân nặng",ENumToastType.WARNING)
        // }else if(orderPacked.NoOfPackage < 0 || orderPacked.WeightReal < 0){
        //     showToast("Số kiện hàng và Cân nặng phải lớn hơn 0",ENumToastType.WARNING)
        // }else{
        APIFinishPacking.fetchData();
        // }
    }


    const handleBack = () => {
        props.navigation.navigate(ENUM_SCREEN_NAME.DASHBOARD_SCREEN)
    }

    const handleCloseDialog = (isFocusPrintCode: boolean) => {
        setShowDialog(false); // Đóng modal
        if(isFocusPrintCode){
            setRequestFocusPrintCode(true)
        }else{
            setRequestFocusCode(true);
        }
    };


    const handleCheckInfo = () => {
        if(order.WeightReal && order.NoOfPackage > 0 && codePrinter) {
            return true
        }else{
            return false
        }
    }

    // const handleGetPrintCode = (data) => {
    //     if (data) {
    //         setCodePrinter(data)
    //         zustandMMKVStorage.setItem('PrinterCode', JSON.stringify(data))
    //     }else{
    //         showToast("Mã máy in không được để trống", ENumToastType.WARNING)
    //         const code = zustandMMKVStorage.getItem('PrinterCode')
    //         if(code){
    //             setCodePrinter(JSON.parse(code.toString()))
    //         }else{
    //             setTitleDialog("Thông báo")
    //             setShowDialog(true)
    //             setMessageDialog("Mã máy in không hợp lệ. Vui lòng quét lại mã QR")
    //         }
    //     }
    // }

    const handleGetPrintCode = React.useCallback(async (data) => {
        setRequestFocusPrintCode(false)
        if (data) {
            zustandMMKVStorage.setItem('PrinterCode', JSON.stringify(data));
            setCodePrinter(data);
            showToast('Lấy Mã máy in thành công', 1);
        } else {
            if(codePrinter){
                setCodePrinter(data);
            }
           showToast('Vui lòng nhập vào mã máy');
        }
    }, []);

    React.useEffect(() => {
        if(!codePrinter){
           const code = zustandMMKVStorage.getItem('PrinterCode')
           if(code){
               const parseCode = JSON.parse(code.toString())
               setCodePrinter(parseCode);
           }
        }
    }, [codePrinter]);

    //new
    const handlePrintLabel  = async (order: MPackedOrder) => {
        setRequestFocusCode(false)
        if(order.Code != 0){
            if(Validator.hasValue(codePrinter)){
                try {
                    const result: MReponseModel = await APIPrintLabelAgain.fetchData(order);
                    if(result && result.StatusCode == 0){
                        if(APIPrintLabelAgain.loading == false){
                            showToast("In vận đơn thành công ", ENumToastType.SUCCESS)
                            // setOrder(defaultOrder)
                        }
                        
                    }else{
                        setShowDialogUpdate(true)
                        setTitleDialog("Lỗi Server")
                        if(Validator.hasValue(result.ErrorString)){
                            setMessageDialog(`Đã xảy ra lỗi khi In Vận Đơn: ${result.ErrorString}`)
                        }else{
                            setMessageDialog(`Đã xảy ra lỗi khi In Vận Đơn: ${APIPrintLabelAgain.error}`);
                        }
                    }
                } catch (error) {
                    setShowDialogUpdate(true);
                    setMessageDialog(`Đã xảy ra lỗi khi IN VẬN ĐƠN : ${error}`);  
                }
                
              
            }else{
                setShowDialog(true);
                setMessageDialog("Mã máy in không được để trống");  
            }
        }
    }

   

    // React.useEffect(() => {
    //     if(requestOpen){
    //         setRequestFocusCode(true)
    //     }
    //     setRequestOpen(false)
    // }, [requestOpen])





//#region Render
    return (
        <ScrollView>
            <CDialog visible={showDialog || showDialogUpdate} onClose={() => showDialog ? handleCloseDialog(initialFocus) : showDialogUpdate ? setShowDialogUpdate(false) : setShowDialogUpdate(false)} title={titleDialog} message={messageDialog} />
            <CLoading loading={Object.values(loadingStates).some(loading => loading)} />
        <View style={styles.container}>
            <View style={styles.viewArea}>
                <View style={styles.area}>
                    <CCustomInput  requestFocus={requestFocusCode} selectTextOnFocus={true} isFocus={!initialFocus} height={30} onBlurValue={handleCartNo}
                        label="Đơn hàng hoàn tất đóng gói"
                        showScanButton={true}
                        showSoftInputOnFocus={false}
                        // value={order.CartNo}
                    />
                </View>

                <View style={styles.area}>
                    <CCustomInput height={30} label="Số kiện hàng" showScanButton={false}
                        value={order.NoOfPackage > 0 ? order.NoOfPackage : 1}
                        onBlurValue={(value) => handleGetOrderPacked(value, 'NoOfPackage')}
                        isNumber={true}
                        editable={isEditInput}
                        keyboardType="numeric"
                        selectTextOnFocus={true} 
                    />
                </View>

                <View style={[styles.areaFlex]}>
                    <View style={styles.inputFlexArea}>
                        <CCustomInput label="Cân nặng (kg)" height={25} showScanButton={false}
                            value={order.WeightReal}
                            onBlurValue={(value) => handleGetOrderPacked(value, 'WeightReal')}
                            isNumber={true}
                            editable={isEditInput}
                            keyboardType="numeric"
                            selectTextOnFocus={true} 
                        />
                    </View>
                    <View style={styles.inputFlexArea}>
                        <CCustomInput label="Dài (cm)" height={25} showScanButton={false}
                            value={order.L}
                            onBlurValue={(value) => handleGetOrderPacked(value, 'L')}
                            isNumber={true}
                            editable={isEditInput}
                            keyboardType="numeric"
                            selectTextOnFocus={true} 
                        />
                    </View>
                </View>
                <View style={[styles.areaFlex]}>
                    <View style={styles.inputFlexArea}>
                        <CCustomInput label="Rộng (cm)" height={25} showScanButton={false}
                            value={order.W}
                            onBlurValue={(value) => handleGetOrderPacked(value, 'W')}
                            isNumber={true}
                            editable={isEditInput}
                            keyboardType="numeric"
                            selectTextOnFocus={true} 
                        />
                    </View>
                    <View style={styles.inputFlexArea}>
                        <CCustomInput label="Cao (cm)" height={25} showScanButton={false}
                            value={order.H}
                            onBlurValue={(value) => handleGetOrderPacked(value, 'H')}
                            isNumber={true}
                            editable={isEditInput}
                            keyboardType="numeric"
                            selectTextOnFocus={true} 
                        />
                    </View>
                </View>

                <View style={styles.blockInfo}>
                    <View style={styles.areaInfo}>
                        <View style={styles.blockText}>
                            <Text style={styles.primaryText}>Khách hàng: {order?.ReceivedBy}</Text>
                        </View>
                    </View>

                    <View style={styles.areaInfo}>
                        <View style={styles.blockText}>
                            <Text style={styles.primaryText}>Địa chỉ giao hàng</Text>
                            <Text numberOfLines={2} style={styles.primaryText}>{order?.Address}</Text>
                        </View>
                    </View>

                    <View style={styles.areaInfo}>
                        <View style={styles.blockText}>
                            <Text style={styles.primaryText}>Kênh bán hàng: {order?.ChannelName}</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.printerArea}>
                    <View style={styles.inputPrintArea}>
                        <CCustomInput selectTextOnFocus={true}
                            isFocus={initialFocus}
                            requestFocus={requestFocusPrintCode}
                         value={codePrinter} onBlurValue={(value) => handleGetPrintCode(value)} height={30} editable={true} showScanButton={true} label="Mã máy in" />
                    </View>
                    {/* <TouchableOpacity onPress={() => handleUnlockPrinter()} style={styles.btnPrinter}>
                            <FontAwesomeIcon style={styles.iconPrinter} icon={faLockOpen}/>
                        </TouchableOpacity> */}
                </View>

            </View>

            <View style={styles.btnArea}>
                <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction, styles.btnBack]}>
                    <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
                </TouchableOpacity>

                {!codeOrder && (
                    <TouchableOpacity style={[styles.btnAction, styles.btnDelete, order.CartNo && order.Code > 0 ? {} : {pointerEvents: 'none', opacity: 0.7}]}>
                        <Text style={[styles.textBtn, ]}>IN VẬN ĐƠN</Text>
                    </TouchableOpacity>
                )}

                {/* Hiển thị nút dưới nếu codeOrder có giá trị */}
                {codeOrder && (
                    <TouchableOpacity style={[styles.btnAction, styles.btnComplete,styles.btnPrinter, statusCode != 0? {pointerEvents: 'none', opacity: 0.7} : {} ]} onPress={() => handlePrintLabel(order)}>
                        <FontAwesomeIcon icon={faPrint} size={20} color="white" />
                        <Text numberOfLines={2} style={[styles.textBtnCen,styles.textbtnPrinter]}>
                            {codeOrder}
                            {/* {codeOrder.length > 7 ? `${codeOrder.slice(0, 7)}...` : codeOrder} */}
                        </Text>

                    </TouchableOpacity>
                )}

                <TouchableOpacity style={[styles.btnAction, styles.btnNext, statusCode == 0 && handleCheckInfo() ? {} : {pointerEvents: 'none', opacity: 0.7}]} onPress={() => handleUpdateOrderPacked(order)}>
                    <Text style={styles.textBtn}>HOÀN TẤT</Text>
                </TouchableOpacity>
            </View>
        </View>
        </ScrollView>

    )
}

export default SrcPackageCompletion

