import { BackHandler, Button, Dimensions, FlatList, Image, Keyboard, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import { faCancel, faCheck, faQrcode, faTrash } from '@fortawesome/free-solid-svg-icons';
import styles from "./SrcDeliveryShippingDetailStyles";
import CCustomList from "@/shared/components/C-CustomList/CCustomList";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import CCustomInput from "@/shared/components/C-CustomInput/CCustomInput";
import { useEffect, useState } from "react";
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


const SrcDeliveryShippingDetail: React.FC<{ route: any, navigation: any }> = ({ route, navigation }) => {


    const shiperCache: MShipper = route.params.item
    const [shipper, setShipper] = useState(shiperCache);
    const [shipperOrder, setShipperOrder] = useState(new MShipperOrder());
    const [listCartNo, setListCartNo] = useState<MPackedOrder[]>([]);
    const [cartNo, setCartNo] = useState(new MOrderShipSession());

    const [itemCartNo,setItemCartNo] = useState(new MPackedOrder());

    const [checkUpdate, setCheckUpdate] = useState(false);

   

    //Dialog
    const [showDialog, setShowDialog] = React.useState(false)
    const [messageDialog, setMessageDialog] = React.useState('')
    const [titleDialog, setTitleDialog] = useState('')
    const [isShowPopDelete, setIsShowPopDelete] = useState(false)
    const [itemDelete, setItemDelete] = useState<any>()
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
    const shipperCode = route.params.item.Code;
    const APIGetShipper2 = apiFunction.GetShipper2();
    // const APIGetCartByShipper = apiFunction.GetCartByShipper(shipperOrder.Code);
    const APISentShipper2 = apiFunction.SentShipper2(cartNo);
    const APIDeleteCartShipper = apiFunction.DeleteCartShipper(shipperOrder.Code);
    const APIUpdateCartShipper2 = apiFunction.UpdateCartShipper2(shipperOrder);

    const APIRemoveCartByShipper2 = apiFunction.RemoveCartByShipper2();

     //loading
     const [loadingStates, setLoadingStates] = React.useState({
        GetShipper2: false,
        SentShipper2: false,
        UpdateCartShipper2: false,
        RemoveCartByShipper2: false,
        DeleteCartShipper: false,
    });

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

    useEffect(() => {
        if (Validator.hasValue(cartNo.Order)) {
            const SentShipper2 =  async () => {
                try {
                    // console.log(cartNo)
                  const result = await APISentShipper2.fetchData(cartNo);
                //   console.log(result)
                } catch (error) {
                    setShowDialog(true);
                    setMessageDialog(`Đã xảy ra lỗi + ${error}`)
                   
                    handleBack();
                }
            }

            SentShipper2();
        }
    }, [cartNo])

    useEffect(() => {
        if (APIGetShipper2.data) {
            setShipper(shiperCache)
            console.log("data: ",APIGetShipper2.data)
            setShipperOrder(APIGetShipper2.data)
            if(Validator.hasListValue(APIGetShipper2.data.ListOrder)){
                setListCartNo(APIGetShipper2.data.ListOrder)
            }
        }
    }, [APIGetShipper2.data])

    // Cart by Shipper
    // useEffect(() => {

    //     if (APIGetCartByShipper.data) {
    //         setListCartNo(APIGetCartByShipper.data)
    //         setCheckUpdate(false);
    //     }

    // }, [APIGetCartByShipper.data])

    // Sent Shipper
    useEffect(() => {
        if (APISentShipper2.data) {
            // Use functional update to prevent duplicate entries
            setListCartNo(prevList => {
                const newItem = APISentShipper2.data;
                // Check if item already exists to prevent duplicates
                const isDuplicate = prevList.some(
                    item => item.CartNo === newItem.CartNo
                );
                
                return isDuplicate 
                    ? prevList 
                    : [...prevList, newItem];
            });
    
            // Reset other states
            setCartNo(new MOrderShipSession());
            setRequestFocusCode(true);
            
            // Show success notification
            showToast(
                "Lấy thành công đơn hàng cần giao", 
                ENumToastType.SUCCESS
            );
            handleSound('success');
        }
    }, [APISentShipper2.data]);
    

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
    useEffect(() => {
        setLoadingStates(prev => ({
            ...prev,
            GetShipper2: APIGetShipper2.loading,
            SentShipper2: APISentShipper2.loading,
            RemoveCartByShipper2: APIRemoveCartByShipper2.loading,
            UpdateCartShipper2: APIUpdateCartShipper2.loading,
            DeleteCartShipper: APIDeleteCartShipper.loading,
        }));
    }, [
        // APIGetCartByShipper.loading,
        APIGetShipper2.loading,
        APISentShipper2.loading,
        APIRemoveCartByShipper2.loading,
        APIUpdateCartShipper2.loading,
          APIDeleteCartShipper.loading
        ]);

    const isLoading = React.useMemo(() => {
            return Object.values(loadingStates).some(loading => loading);
    }, [loadingStates]);

    //lỗi server
    useEffect(() => {
        if (APIGetShipper2.error) {
            setTitleDialog('Lỗi Server')
            setShowDialog(true)
            setMessageDialog(`Đã xảy ra lỗi khi lấy Đơn vị vận chuyển: ${APIGetShipper2.error}`)
        }

        if (APISentShipper2.error) {
            setShowDialog(true);
            setMessageDialog(`Đã xảy ra lỗi khi lấy đơn hàng cần giao: ${APISentShipper2.error}`);
            setTitleDialog("Lỗi Server");
            setRequestFocusCode(true)
            handleSound('error')
        }
        if (APIRemoveCartByShipper2.error) {
            setShowDialog(true);
            setMessageDialog(`Đã xảy ra lỗi khi xóa Đơn hàng: ${APIRemoveCartByShipper2.error}`);
            setTitleDialog("Lỗi Server");
            setRequestFocusCode(true)
        }
        if (APIUpdateCartShipper2.error) {
            setShowDialog(true)
            setTitleDialog('Lỗi Server')
            setMessageDialog(`Đã xảy ra lỗi Hoàn tất đợt giao hàng: ${APIUpdateCartShipper2.error}`)
        }
        if (APIDeleteCartShipper.error) {
            setShowDialog(true)
            setTitleDialog('Lỗi Server')
            setMessageDialog(`Đã xảy ra lỗi khi Xóa đợt giao hàng: ${APIDeleteCartShipper.error}`)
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
            setTitleDialog('Lỗi')
            setShowDialog(true)
            setMessageDialog(error instanceof Error ? error.message : String(error));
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
                setTitleDialog('Lỗi')
                setShowDialog(true)
                setMessageDialog(error instanceof Error ? error.message : String(error));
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
                setTitleDialog('Lỗi')
                setShowDialog(true)
                setMessageDialog(error instanceof Error ? error.message : String(error));
                handleBack();
            }
        }


    //#endregion

    const handleGetCartNo = (value: string) => {
        setSelectCode(false)
        setRequestFocusCode(false)
        if (value) {
            setCartNo({ ...new MOrderShipSession, Order: value, ShipSession: shipperOrder.Code })
        } else {
            setCartNo(new MOrderShipSession())
        }
    }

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


    const handleOpenComplete = (shipper: MShipperOrder) => {
        if (shipper.Code > 0) {
            setTypeDialog(1)
            setIsShowPopDelete(true)
        }
    }

    const handleBack = () => {
        navigation.goBack()
    }

    const handleComplete = async (ship: MShipperOrder) => {
        if (ship) {
            UpdateCartShipper2(ship)
            setIsShowPopDelete(false)
        }
    }

    const handleCloseDialog = () => {
        setShowDialog(false); // Đóng modal
    };

    const hanldeCancelDelete = () => {
        setItemDelete(null)
        setIsShowPopDelete(false)
    }

    const handleDeleteProduct = async (item: any) => {
       if(item.Code > 0){
        DeleteCartShipper(item)
        setIsShowPopDelete(false);
       }
      
    };

    const handleRemoveCart = (item: MPackedOrder) => {
        if(item &&  shipperOrder.Code > 0 && item.Code > 0){
            item.ShipSession = shipperOrder.Code
            RemoveCartByShipper2(item)
            setIsShowPopDelete(false);
        }else{
            setShowDialog(true)
            setTitleDialog("Lỗi")
            setMessageDialog("Thông tin đơn hàng hoặc đơn vị vận chuyển không chính xác!");
        }
    }




    return (
        <View style={styles.container}>
            {typeDialog == 0 && (
                <Modal
                    animationType="fade"
                    transparent={true}
                    visible={isShowPopDelete}
                >
                    <View style={styles.centeredView}>
                        <View style={styles.modalView}>
                            <Text style={styles.modalTitle}>Bạn chắc chắn muốn xóa {isCartOnList ? 'Đơn hàng' : 'Đợt giao hàng'}  <Text style={{color:palette.DarkGreen}}>{itemCartNo ? itemCartNo.CartNo : ''}</Text></Text>
                            <Text numberOfLines={10} style={styles.modalText}>
                                Dữ liệu bị xóa sẽ <Text style={styles.notBold}>KHÔNG THỂ</Text> phục hồi lại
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


            <CLoading loading={isLoading} />
            <CDialog visible={showDialog} onClose={handleCloseDialog} title={titleDialog} message={messageDialog} />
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
                        <FlatList
                        style={{height: HEIGHT- 310}}
                        data={listCartNo}
                        numColumns={1}
                        keyExtractor={(item, index) => index.toString()}
                        showsVerticalScrollIndicator={false}
                        scrollEnabled={true}
                        removeClippedSubviews={true}
                        maxToRenderPerBatch={10}
                        windowSize={21}
                        // getItemLayout={(data, index) => ({
                        //     length: 60, // Estimate item height
                        //     offset: 60 * index,
                        //     index,
                        // })}
                        renderItem={({ item }) => (
                            <CartItem 
                                item={item} 
                                onDelete={handleOpenDeleteCart} 
                            />
                        )}
                    />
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

export default SrcDeliveryShippingDetail
