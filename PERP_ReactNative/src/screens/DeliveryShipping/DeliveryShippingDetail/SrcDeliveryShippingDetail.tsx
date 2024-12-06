import { BackHandler, Button, Dimensions, Image, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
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


const SrcDeliveryShippingDetail: React.FC<{ route: any, navigation: any }> = ({ route, navigation }) => {


    const shiperCache: MShipper = route.params.item
    const [shipper, setShipper] = useState(shiperCache);
    const [shipperOrder, setShipperOrder] = useState(new MShipperOrder());
    const [listCartNo, setListCartNo] = useState<MPackedOrder[]>([]);
    const [cartNo, setCartNo] = useState(new MOrderShipSession());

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

    //toast
    const { showToast } = useToast();

    const {handleSound} = useSound();

    //api service
    const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.DELIVERY_SHIPPING_FUNCTION);
    const apiFunction = useApiFunction(functionCache);

    // api call

    const APIGetMobileProduct = apiFunction?.GetShipper(route.params.item.Code);
    const APIGetCartByShipper = apiFunction.GetCartByShipper(shipperOrder.Code);
    const APISentShipper2 = apiFunction.SentShipper2();
    const APIDeleteCartShipper = apiFunction.DeleteCartShipper(shipperOrder.Code);
    const APIUpdateCartShipper = apiFunction?.UpdateCartShipper(shipperOrder);

     //loading
     const [loadingStates, setLoadingStates] = React.useState({
        GetShipper: false,
        GetCartByShipper: false,
        SentShipper: false,
        DeleteCartShipper: false,
    });


    

    useEffect(() => {
        APIGetMobileProduct.fetchData();
    }, [])

    // useEffect(() => {
    //     if (shipperOrder && shipperOrder.Code > 0) {
    //         APIGetCartByShipper.fetchData();
    //     }
    // }, [shipperOrder])

    useEffect(() => {
        if (Validator.hasValue(cartNo.Order)) {
            const SentShipper2 =  async () => {
                try {
                  const result = await APISentShipper2.fetchData();
                  console.log(result)
                } catch (error) {
                    showToast(`Đã xảy ra lỗi + ${error}`)
                    handleBack();
                }
            }

            SentShipper2();
        }
    }, [cartNo])

    useEffect(() => {
        if (APIGetMobileProduct.data) {
            setShipper(shiperCache)
            setShipperOrder(APIGetMobileProduct.data)
        }
    }, [APIGetMobileProduct.data])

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
            setCartNo(new MOrderShipSession())
            // APIGetCartByShipper.fetchData()
            // setSelectCode(true)
            setRequestFocusCode(true)
            showToast("Lấy thành công đơn hàng cần giao", ENumToastType.SUCCESS);
            handleSound('success');
           
            setListCartNo(prevList => [...prevList, APISentShipper2.data]);
        }

    }, [APISentShipper2.data])

    //delete
    // useEffect(() => {
    //     if (APIDeleteCartShipper.data) {
    //         showToast("Xóa đợt giao hàng thành công !", ENumToastType.SUCCESS)
    //         setCartNo(new MOrderShipSession)
    //     }

    // }, [APIDeleteCartShipper.data])

    //update
    // useEffect(() => {

    // },[APIUpdateCartShipper.data])

    //loading
    useEffect(() => {
        setLoadingStates(prev => ({
            ...prev,
            // GetCartByShipper: APIGetCartByShipper.loading,
            SentShipper: APISentShipper2.loading,
            // DeleteCartShipper: APIDeleteCartShipper.loading,
        }));
    }, [
        // APIGetCartByShipper.loading,
         APISentShipper2.loading,
        //   APIDeleteCartShipper.loading
        ]);

    //lỗi server
    useEffect(() => {
        // if (APIGetCartByShipper.error) {
        //     setTitleDialog('Lỗi Server')
        //     setShowDialog(true)
        //     setMessageDialog(`Đã xảy ra lỗi khi lấy danh sách đơn hàng: ${APIGetCartByShipper.error}`)
        // }
        if (APISentShipper2.error) {
          
            showToast(`Đã xảy ra lỗi khi lấy đơn hàng: ${APISentShipper2.error}`,ENumToastType.ERROR)
            // setCartNo(new MOrderShipSession)
            setRequestFocusCode(true)
            handleSound('error')
        }
        // if (APIDeleteCartShipper.error) {
        //     setShowDialog(true)
        //     setTitleDialog('Lỗi Server')
        //     setMessageDialog(`Đã xảy ra lỗi khi Xóa đợt giao hàng: ${APIDeleteCartShipper.error}`)
        // }
    }, [
        // APIGetCartByShipper.error,
         APISentShipper2.error,
        //   APIDeleteCartShipper.error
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

    const handleGetCartNo = (value: string) => {
        setSelectCode(false)
        setRequestFocusCode(false)
        if (Validator.hasValue(value)) {
            setCartNo({ ...new MOrderShipSession, Order: value, ShipSession: shipperOrder.Code })
        } else {
            setCartNo(new MOrderShipSession())
        }
    }

    const handleOpenDelete = async (shipper: MShipperOrder) => {
        if (shipper.Code > 0) {
            setTypeDialog(0)
            setIsShowPopDelete(true)
        }
    }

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
            setIsShowPopDelete(false)
            
            await APIUpdateCartShipper.fetchData(ship)
            setListCartNo([])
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
        setIsShowPopDelete(false)
        setListCartNo([])
        // await APIDeleteCartShipper.fetchData();
        // await APIGetMobileProduct.fetchData()
    };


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
                            <Text style={styles.modalTitle}>Bạn chắc chắn muốn xóa</Text>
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
                                    onPress={() => handleDeleteProduct(itemDelete)}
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
                                Đơn hàng hoàn tất sẽ <Text style={styles.notBold}>KHÔNG THỂ</Text> hoàn tác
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


            <CLoading loading={Object.values(loadingStates).some(loading => loading)} />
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
                />
            </View>

            {/* Danh sách đơn hàng cần giao */}
            <View style={styles.area}>
                <Text style={styles.title}>Danh sách đơn hàng cần giao</Text>
                <View style={styles.orderListArea}>
                    {listCartNo.length === 0 ? (
                        <Text style={styles.noDataText}>Không tìm thấy dữ liệu</Text>
                    ) : (
                        <CCustomList data={listCartNo} textField="CartNo" type={100} />
                    )}
                </View>
            </View>


            {/* Các nút Action */}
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
        </View>

    )
}

export default SrcDeliveryShippingDetail
