import { BackHandler, Button, Dimensions, FlatList, Image, Keyboard, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import { faCancel, faCheck, faQrcode, faTrash } from '@fortawesome/free-solid-svg-icons';
import styles from "./SrcDeliveryShippingDetailStyles";
import CCustomList from "@/shared/components/C-CustomList/CCustomList";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { useCallback, useEffect, useRef, useState } from "react";
import { ENUM_SCREEN_NAME } from "@/shared/enum/screen-name.enum";
import { ENUM_FUNCTION_NAME } from "@/shared/enum/function-name.enum";
import { zustandMMKVStorage } from "@/shared/utils/storage";
import useApiFunction from "@/shared/services/hooks/useApiFunction";
import MShipper from "../shared/models/M-Shipper.model";
import MOrderShipSession from "../shared/models/M-OrderShipSession.model";
import MShipperOrder from "../shared/models/M-ShipperOrder.model";
import Validator from "@/shared/utils/dataValidate";
import MPackedOrder from "../shared/models/M-PackedOrder.model";
import CLoading from "@/shared/components/C-Loading/C-Loading";
import CDialog from "@/shared/components/C-Dialog/C-Dialog";
import { useToast } from "@/shared/contexts/toast.context";
import { ENumToastType } from "@/shared/enum/toast-type.enum";
import { palette } from "@/theme/themes";
import useSound from "@/shared/services/hooks/useSound";
import CCustomSwipeList from "@/shared/components/C-CustomSwipeList/CCustomSwipeList";
import MReponseModel from "@/shared/models/M-Reponse.model";
import FormContainerAnimated from "@/shared/components/C-FormContainerAnimated/FormContainerAnimated";
import { HEIGHT } from "@/shared/utils/responsive";
import CartItem from "../shared/components/C-CartItem";
import CartList from "../shared/components/C-CartList";
import { debounce } from "lodash";


const SrcDeliveryShippingDetail: React.FC<{ route: any, navigation: any }> = ({ route, navigation }) => {


    const shiperCache = React.useMemo(() => route.params.item, [route.params.item]);
    const shipperCode = React.useMemo(() => route.params.item.Code, [route.params.item]);

    const [shipper, setShipper] = useState(shiperCache);
    const [shipperOrder, setShipperOrder] = useState(new MShipperOrder());
    const [listCartNo, setListCartNo] = useState<MPackedOrder[]>([]);
    const [cartNo, setCartNo] = useState(new MOrderShipSession());

    const [itemCartNo,setItemCartNo] = useState(new MPackedOrder());

    // Memoized dialog states
    const [dialogState, setDialogState] = useState({
        show: false,
        message: '',
        title: '',
        type: -1
    });

    const [titleDialog, setTitleDialog] = useState('')
    const [isShowPopDelete, setIsShowPopDelete] = useState(false)
    const [typeDialog, setTypeDialog] = useState(-1);

    const [selectCode, setSelectCode] = React.useState(false)
    const [requestFocusCode, setRequestFocusCode] = React.useState(false)
    const [isKeyboardVisible, setKeyboardVisible] = React.useState(false);

    const [isCartOnList, setIsCartOnList] = useState(false)

    //toast
    const { showToast } = useToast();

    const {handleSound} = useSound();

    //api service
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.DELIVERY_SHIPPING_FUNCTION);
    const apiFunction = useApiFunction(functionCache);

    // api call
  
    const APIGetShipper2 = apiFunction.GetShipper2();
    // const APIGetCartByShipper = apiFunction.GetCartByShipper(shipperOrder.Code);
    const APISentShipper2 = apiFunction.SentShipper2(cartNo);
    const APIDeleteCartShipper = apiFunction.DeleteCartShipper(shipperOrder.Code);
    const APIUpdateCartShipper2 = apiFunction.UpdateCartShipper2(shipperOrder);

    const APIRemoveCartByShipper2 = apiFunction.RemoveCartByShipper2();

     //loading
    //  const [loadingStates, setLoadingStates] = React.useState({
    //     GetShipper2: false,
    //     SentShipper2: false,
    //     UpdateCartShipper2: false,
    //     RemoveCartByShipper2: false,
    //     DeleteCartShipper: false,
    // });

    useEffect(() => {
        if(shipperCode && shipperCode > 0){
            APIGetShipper2.fetchData(shipperCode);
        }
    }, [shipperCode])

    // useEffect(() => {
    //     if (shipperOrder && shipperOrder.Code > 0) {
    //         APIGetCartByShipper.fetchData();
    //     }
    // }, [shipperOrder])

    // useEffect(() => {
    //     if (Validator.hasValue(cartNo.Order)) {
    //         const SentShipper2 =  async () => {
    //             try {
    //                 // console.log(cartNo)
    //               const result = await APISentShipper2.fetchData(cartNo);
    //             //   console.log(result)
    //             } catch (error) {
    //                 setShowDialog(true);
    //                 setMessageDialog(`Đã xảy ra lỗi + ${error}`)
                   
    //                 handleBack();
    //             }
    //         }

    //         SentShipper2();
    //     }
    // }, [cartNo])

    useEffect(() => {
        if (APIGetShipper2.data) {
            setShipper(shiperCache)
            // console.log("data: ",APIGetShipper2.data)
            setShipperOrder(APIGetShipper2.data)
            if(Validator.hasListValue(APIGetShipper2.data.ListOrder)){
                setListCartNo(APIGetShipper2.data.ListOrder)
            }
        }
    }, [APIGetShipper2.data])


    // Sent Shipper
    const memoizedSetListCartNo = React.useCallback((result) => {
        if(!Validator.hasValue(result)) return;
        setListCartNo(prevList => {
            const isDuplicate = prevList.some(item => item.CartNo === result.CartNo);
            return isDuplicate ? prevList : [...prevList, result];
        });
    }, []);

    const processResultQueue = useRef<any[]>([]);
    const isProcessing = useRef(false);
    
    const processResultsQueue = useCallback(() => {
        // Bắt đầu đo thời gian xử lý queue
        // const queueProcessingStartTime = performance.now();

        // Kiểm tra điều kiện xử lý queue
        if (isProcessing.current || processResultQueue.current.length === 0) {
            // const queueProcessingEndTime = performance.now();
            // console.log(`Quick Queue Processing Duration: ${queueProcessingEndTime - queueProcessingStartTime} ms`);
            isProcessing.current = false;
            return;
        }
    
         // Đánh dấu đang xử lý
        isProcessing.current = true;
        
        // Lấy phần tử đầu tiên từ queue
        const result = processResultQueue.current.shift();
        // Sử dụng microtask cho xử lý không blocking
    queueMicrotask(() => {
        try {
            // Bắt đầu đo thời gian xử lý chi tiết
            // const detailedProcessingStartTime = performance.now();

            React.startTransition(() => {
                // Batch critical updates
                setCartNo(new MOrderShipSession());
                setRequestFocusCode(true);    

                // Defer non-critical updates
                requestAnimationFrame(() => {
                    // Đo thời gian từ lúc bắt đầu xử lý chi tiết
                    const nonCriticalUpdatesStartTime = performance.now();
                    
                    // Optimize list update
                    memoizedSetListCartNo(result);

                    // Đo thời gian non-critical updates
                    // const nonCriticalUpdatesDuration = performance.now() - nonCriticalUpdatesStartTime;
                    // console.log(`Non-Critical Updates Duration: ${nonCriticalUpdatesDuration} ms`);

                    // Reset processing state
                    isProcessing.current = false;
                    
                    // Đo tổng thời gian xử lý queue
                    // const detailedProcessingEndTime = performance.now();
                    // const detailedProcessingDuration = detailedProcessingEndTime - detailedProcessingStartTime;
                    // console.log(`Detailed Queue Processing Duration: ${detailedProcessingDuration} ms`);

                    // Continue processing queue
                    processResultsQueue();
                });
            });
        } catch (error) {
            console.error('Queue Processing Error:', error);
            
            // Đo thời gian khi có lỗi
            // const errorProcessingEndTime = performance.now();
            // const errorProcessingDuration = errorProcessingEndTime - queueProcessingStartTime;
            // console.log(`Error Processing Duration: ${errorProcessingDuration} ms`);

            isProcessing.current = false;
        }
    });
}, [memoizedSetListCartNo]);
    
const memoizedFetchData = useCallback(
    debounce(async (cartNo) => {
        // Bắt đầu đo thời gian toàn bộ hàm
        // const totalStartTime = performance.now();
        try {
            // Validation
            if (!Validator.hasValue(cartNo.Order)) {
                // const validationEndTime = performance.now();
                // console.log(`Validation Duration: ${validationEndTime - totalStartTime} ms`);
                return;
            }
            
            // Bắt đầu đo thời gian network request
            // const networkStartTime = performance.now();
            
            // Thực hiện API call
            const result = await APISentShipper2.fetchData(cartNo);
            
            // Kết thúc đo thời gian network request
            // const networkEndTime = performance.now();
            // const networkDuration = networkEndTime - networkStartTime;
            
            // Log chi tiết thời gian network
            // console.log(`Network Request Duration: ${networkDuration} ms`);

            if(result){
                // Bắt đầu đo thời gian queue processing
                handleSound('success');
                showToast("Lấy thành công đơn hàng cần giao", ENumToastType.SUCCESS);
                // const queueProcessingStartTime = performance.now();
                // Processing logic
                queueMicrotask(() => {
                    processResultQueue.current.push(result);
                    processResultsQueue();

                    // Đo thời gian queue processing
                    // const queueProcessingEndTime = performance.now();
                    // const queueProcessingDuration = queueProcessingEndTime - queueProcessingStartTime;
                    // console.log(`Queue Processing Initiation Duration: ${queueProcessingDuration} ms`);
                });
            }
            
            // Đo tổng thời gian thực thi
            // const totalExecutionTime = performance.now() - totalStartTime;
            // console.log(`Total Function Execution Time: ${totalExecutionTime} ms`);

        } catch (error) {
            // Đo thời gian khi có lỗi
            // const errorEndTime = performance.now();
            // const errorDuration = errorEndTime - totalStartTime;
            // console.error(`Fetch error after ${errorDuration} ms:`, error);
            setDialogState({
                show:true,
                message: `Đã xảy ra lỗi ${error}`,
                title: 'Lỗi',
                type: null
            })
            handleBack();
        }
    }, 100),
    [cartNo]
);
    
    useEffect(() => {
        memoizedFetchData(cartNo);
        
        return () => {
            memoizedFetchData.cancel(); // Hủy debounce nếu component unmount
        };
    }, [cartNo, memoizedFetchData]);

    
    //delete
    useEffect(() => {
        if (APIDeleteCartShipper.data) {
            showToast("Xóa đợt giao hàng thành công !", ENumToastType.SUCCESS)
            setCartNo(new MOrderShipSession)
        }

    }, [APIDeleteCartShipper.data])

    //update
    // useEffect(() => {

    // },[APIUpdateCartShipper.data])

    //loading
    // useEffect(() => {
    //     setLoadingStates(prev => ({
    //         ...prev,
    //         GetShipper2: APIGetShipper2.loading,
    //         SentShipper2: APISentShipper2.loading,
    //         RemoveCartByShipper2: APIRemoveCartByShipper2.loading,
    //         UpdateCartShipper2: APIUpdateCartShipper2.loading,
    //         DeleteCartShipper: APIDeleteCartShipper.loading,
    //     }));
    // }, [
    //     // APIGetCartByShipper.loading,
    //     APIGetShipper2.loading,
    //     APISentShipper2.loading,
    //     APIRemoveCartByShipper2.loading,
    //     APIUpdateCartShipper2.loading,
    //       APIDeleteCartShipper.loading
    //     ]);

    // const isLoading = React.useMemo(() => {
    //         return Object.values(loadingStates).some(loading => loading);
    // }, [loadingStates]);

    
    const loadingStates = React.useMemo(() => ({
        GetShipper2: APIGetShipper2.loading,
        SentShipper2: APISentShipper2.loading,
        RemoveCartByShipper2: APIRemoveCartByShipper2.loading,
        UpdateCartShipper2: APIUpdateCartShipper2.loading,
        DeleteCartShipper: APIDeleteCartShipper.loading,
    }), [
        APIGetShipper2.loading,
        APISentShipper2.loading,
        APIRemoveCartByShipper2.loading,
        APIUpdateCartShipper2.loading,
        APIDeleteCartShipper.loading
    ]);
    
    const isLoading = React.useMemo(() => 
        Object.values(loadingStates).some(loading => loading),
    [loadingStates]);
    

    //lỗi server
    useEffect(() => {
        if (APIGetShipper2.error) {
            setTitleDialog('Lỗi Server')
            setDialogState({
                show: true,
                message: `Đã xảy ra lỗi khi lấy Đơn vị vận chuyển: ${APIGetShipper2.error}`,
                title: 'Lỗi',
                type: null
            });
        }

        if (APISentShipper2.error) {
            setDialogState({
                show: true,
                message:`Đã xảy ra lỗi khi lấy đơn hàng cần giao: ${APISentShipper2.error}`,
                title: 'Lỗi Server',
                type: null
            });
            setRequestFocusCode(true)
            handleSound('error')
        }
        if (APIRemoveCartByShipper2.error) {
            setDialogState({
                show: true,
                message:`Đã xảy ra lỗi khi xóa Đơn hàng: ${APIRemoveCartByShipper2.error}`,
                title: 'Lỗi Server',
                type: null
            });
            setRequestFocusCode(true)
        }
        if (APIUpdateCartShipper2.error) {
            setDialogState({
                show: true,
                message:`Đã xảy ra lỗi Hoàn tất đợt giao hàng: ${APIUpdateCartShipper2.error}`,
                title: 'Lỗi Server',
                type: null
            });
        }
        if (APIDeleteCartShipper.error) {
            setDialogState({
                show: true,
                message:`Đã xảy ra lỗi khi Xóa đợt giao hàng: ${APIDeleteCartShipper.error}`,
                title: 'Lỗi Server',
                type: null
            });
        }
    }, [
        // APIGetCartByShipper.error,
         APIGetShipper2.error,
         APISentShipper2.error,
         APIRemoveCartByShipper2.error,
         APIUpdateCartShipper2.error,
         APIDeleteCartShipper.error
        ])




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

     React.useEffect(() => {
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

    //#region  API
    const DeleteCartShipper = async (shipper: MShipperOrder) => {
        try {
             await  APIDeleteCartShipper.fetchData(shipper.Code);
             if(APIDeleteCartShipper.loading == false && !APIDeleteCartShipper.error){
                    showToast("Xóa đợt giao hàng thành công",ENumToastType.SUCCESS)
                    APIGetShipper2.fetchData(shipperCode);
            }
        } catch (error) {
            setDialogState({
                show: true,
                message:error instanceof Error ? error.message : String(error),
                title: 'Lỗi',
                type: null
            });
            handleBack();
        }
    }
        const UpdateCartShipper2 = async (shipper: MShipperOrder) => {
            try {
                 await  APIUpdateCartShipper2.fetchData({ShipSession: shipper.Code});
                 if(APIUpdateCartShipper2.loading == false && !APIUpdateCartShipper2.error){
                                showToast("Hoàn tất giao hàng thành công",ENumToastType.SUCCESS)
                                APIGetShipper2.fetchData(shipperCode);
                }
                // if(result){
                //     if(result.ObjectReturn || result.StatusCode == 0){
                //         if(APIUpdateCartShipper2.loading == false){
                //             showToast("Hoàn tất đơn hàng thành công",ENumToastType.SUCCESS)
                //             setListCartNo([])
                //         }
                //     }
                //     else{
                //         if(Validator.hasValue(result.ErrorString)){
                //             setShowDialog(true)
                //             setMessageDialog(result.ErrorString);
                //             setTitleDialog('Lỗi')
                //         }else{
                //             showToast("Đã xảy ra lỗi khi Hoàn tất đơn hàng",ENumToastType.ERROR);
                //         }
                //     }
                // }
            } catch (error) {
                setDialogState({
                    show: true,
                    message:error instanceof Error ? error.message : String(error),
                    title: 'Lỗi',
                    type: null
                });
                handleBack();
            }
        }

        const RemoveCartByShipper2 = async (order: MPackedOrder) => {
            try {
                const param = {CartID:order.Code, ShipSession: order.ShipSession}
                await  APIRemoveCartByShipper2.fetchData(param);
                if(APIRemoveCartByShipper2.loading == false && !APIRemoveCartByShipper2.error){
                    setListCartNo(prevList => 
                        prevList.filter(item => item.Code !== order.Code)
                    );
                    showToast("Xóa thành công đơn hàng",ENumToastType.SUCCESS)
                    // APIGetShipper2.fetchData(shipperCode);
                }
                // if(result){
                //     if(result.ObjectReturn || result.StatusCode == 0){
                
                //         if(APIRemoveCartByShipper2.loading == false){
                //             showToast("Xóa thành công đơn hàng",ENumToastType.SUCCESS)
                //         }
                    
                //     }
                //     else{
                //         if(Validator.hasValue(result.ErrorString)){
                //             setShowDialog(true)
                //             setMessageDialog(result.ErrorString);
                //             setTitleDialog('Lỗi')
                //         }else{
                //             showToast("Đã xảy ra lỗi khi Lấy hóa đơn",ENumToastType.ERROR);
                //         }
                //     }
                // }
            } catch (error) {
                setDialogState({
                    show: true,
                    message:error instanceof Error ? error.message : String(error),
                    title: 'Lỗi',
                    type: null
                });
                handleBack();
            }
        }


    //#endregion

    const handleGetCartNo = React.useCallback((value: string) => {
        setRequestFocusCode(false)
        setCartNo(value 
          ? { ...new MOrderShipSession(), Order: value, ShipSession: shipperOrder.Code }
          : new MOrderShipSession()
        );
      }, [shipperOrder.Code]);

      

    const handleOpenDelete = async (shipper: MShipperOrder) => {
        if (shipper.Code > 0) {
            setIsCartOnList(false)
            setTypeDialog(0)
            setIsShowPopDelete(true)
            setItemCartNo(new MPackedOrder());
        }
    }


    const handleOpenDeleteCart = React.useCallback((cart: MPackedOrder) => {
        if (cart.Code > 0 || Validator.hasValue(cart.CartNo)) {
            setTypeDialog(0)
            setIsCartOnList(true)
            setIsShowPopDelete(true)
            setItemCartNo(cart)
        }
    }, []);


    const handleOpenComplete = React.useCallback((shipper: MShipperOrder) => {
        if (shipper.Code > 0) {
            setTypeDialog(1)
            setIsShowPopDelete(true)
        }
    },[]);

    const handleBack = () => {
        navigation.goBack()
    }

    const handleComplete =  React.useCallback( (ship: MShipperOrder) => {
        if (ship) {
            UpdateCartShipper2(ship)
            setIsShowPopDelete(false)
        }
    },[])

    // const handleCloseDialog = () => {
    //     setShowDialog(false); // Đóng modal
    // };

    const hanldeCancelDelete = () => {
        setIsShowPopDelete(false)
    }

    const handleDeleteProduct =  React.useCallback((item: any) => {
       if(item.Code > 0){
        DeleteCartShipper(item)
        setIsShowPopDelete(false);
       }
      
    },[]);

    const handleRemoveCart = (item: MPackedOrder) => {
        if(item &&  shipperOrder.Code > 0 && item.Code > 0){
            item.ShipSession = shipperOrder.Code
            RemoveCartByShipper2(item)
            setIsShowPopDelete(false);
        }else{
            setDialogState({
                show: true,
                message: "Thông tin đơn hàng hoặc đơn vị vận chuyển không chính xác!",
                title: 'Lỗi',
                type: null
            });
        }
    }



    //optimize render
    const renderLoading= React.useMemo(() => {
        return (
            <>
                <CLoading loading={isLoading} />
            </>
        );
    }, [isLoading]);

    const renderList = React.useMemo(() => {
        return (
            <>
                <CartList
                    data={listCartNo}
                    height={HEIGHT - 320}
                    onDeleteItem={handleOpenDeleteCart}
                />
            </>
        );
    }, [listCartNo]);




    return (
        <View style={styles.container}>
            {renderLoading}
            {typeDialog == 0 && (
                <Modal
                    animationType="fade"
                    transparent={true}
                    visible={isShowPopDelete}
                >
                    <View style={styles.centeredView}>
                        <View style={styles.modalView}>
                            <Text style={styles.modalTitle}>Bạn chắc chắn muốn xóa {isCartOnList ? 'Đơn hàng' : 'Đợt giao hàng'}  <Text style={{color:palette.DarkGreen}}>{itemCartNo ? itemCartNo.CartNo : ''}</Text></Text>
                            {/* <Text numberOfLines={10} style={styles.modalText}>
                                Dữ liệu bị xóa sẽ <Text style={styles.notBold}>KHÔNG THỂ</Text> phục hồi lại
                            </Text> */}
                            <View style={styles.btnPopArea}>
                                <TouchableOpacity
                                    style={[styles.button, styles.btnCancel]}
                                    onPress={() => hanldeCancelDelete()}
                                >
                                    <FontAwesomeIcon icon={faCancel} color={palette.DarkGreen} />
                                    <Text style={[styles.buttonText, styles.btnTextCancel]}>HỦY</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.button, styles.btnDeleteDialog]}
                                    onPress={() => isCartOnList ? handleRemoveCart(itemCartNo) : handleDeleteProduct(shipperOrder)}
                                >
                                    <FontAwesomeIcon icon={faTrash} color="white" />
                                    <Text style={styles.buttonText}>ĐỒNG Ý</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>
            )}

            {typeDialog == 1 && (
                <Modal
                    animationType="fade"
                    transparent={true}
                    visible={isShowPopDelete}
                >
                    <View style={styles.centeredView}>
                        <View style={styles.modalView}>
                            <Text style={styles.modalTitle}>Xác nhận hoàn tất</Text>
                            <Text numberOfLines={10} style={styles.modalText}>
                                Đợt giao hàng hoàn tất sẽ <Text style={styles.notBold}>KHÔNG THỂ</Text> hoàn tác
                            </Text>
                            <View style={styles.btnPopArea}>
                                <TouchableOpacity
                                    style={[styles.button, styles.btnCancel]}
                                    onPress={() => hanldeCancelDelete()}
                                >
                                    <FontAwesomeIcon icon={faCancel} color={palette.DarkGreen} />
                                    <Text style={[styles.buttonText, styles.btnTextCancel]}>HỦY</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.button, styles.btnConfirmDialog]}
                                    onPress={() => handleComplete(shipperOrder)}
                                >
                                    <FontAwesomeIcon icon={faCheck} color="white" />
                                    <Text style={styles.buttonText}>XÁC NHẬN</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>
            )}


            <CDialog 
                visible={dialogState.show} 
                onClose={() => setDialogState(prev => ({...prev, show: false}))} 
                title={dialogState.title} 
                message={dialogState.message} 
            />
            {/* Đơn vị vận chuyển */}
            <View style={styles.area}>
                <Text style={styles.title}>Đơn vị vận chuyển</Text>
                <View>
                    <Text style={styles.textShipping}>{shipper?.VNName}</Text>
                </View>
            </View>

            {/* Đơn hàng cần giao */}
            <View style={styles.area}>
                {/* <Text style={styles.title}>Đơn hàng cần giao</Text>
                <View style={styles.orderArea}>
                    <TextInput style={styles.inputOrder} />
                    <TouchableOpacity style={styles.iconOrderArea}>
                        <FontAwesomeIcon
                            icon={faQrcode}
                            size={30}
                            color="white"
                        />
                    </TouchableOpacity>
                </View> */}
                <CCustomInput focusable={selectCode}  requestFocus={requestFocusCode} selectTextOnFocus={true} isFocus={true} label="Đơn hàng cần giao" showScanButton={true}
                    onBlurValue={handleGetCartNo}
                    value={cartNo.Order}
                    showSoftInputOnFocus={false}
                />
            </View>

            {/* Danh sách đơn hàng cần giao */}
            <View style={styles.area}>
                <Text style={styles.title}>Danh sách đơn hàng cần giao:  <Text>{listCartNo.length > 0 ? listCartNo.length : 0}</Text> </Text>
                {/* <View style={styles.orderListArea}> */}
                    {listCartNo.length === 0 ? (
                        <Text style={styles.noDataText}>Không có dữ liệu</Text>
                    ) : (
                        renderList
                    )}
                {/* </View> */}
            </View>


            {/* Các nút Action */}
            <View style={styles.footer}>
    <FormContainerAnimated show={!isKeyboardVisible}>
            <View style={styles.btnArea}>
                <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction, styles.btnBack]}>
                    <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnDelete, listCartNo.length > 0? {} : { pointerEvents: 'none', opacity: 0.7 }]} onPress={() => handleOpenDelete(shipperOrder)}>
                    <Text style={styles.textBtn}>XÓA ĐỢT GIAO HÀNG</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleOpenComplete(shipperOrder)} style={[styles.btnAction, styles.btnNext, listCartNo.length > 0 ? {} : { pointerEvents: 'none', opacity: 0.7 }]}>
                    <Text style={styles.textBtn}>HOÀN TẤT</Text>
                </TouchableOpacity>
            </View>
            </FormContainerAnimated>
            </View>

        </View>

    )
}

export default React.memo(SrcDeliveryShippingDetail);
