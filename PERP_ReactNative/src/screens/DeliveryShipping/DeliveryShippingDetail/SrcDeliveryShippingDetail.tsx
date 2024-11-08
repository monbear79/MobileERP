import { BackHandler, Button, Dimensions, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native"
import * as React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import { faQrcode } from '@fortawesome/free-solid-svg-icons';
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


const SrcDeliveryShippingDetail: React.FC<{ route: any, navigation:any }> = ({  route, navigation }) => {
    

    const shiperCache: MShipper = route.params.item
    const [shipper, setShipper ] = useState(shiperCache);
    const [shipperOrder, setShipperOrder] = useState(new MShipperOrder());
    const [listCartNo, setListCartNo] = useState<MPackedOrder[]>([]);
    const [cartNo,setCartNo] = useState(new MOrderShipSession());

    //loading
    const [loadingStates, setLoadingStates] = React.useState({
        GetShipper: false,
        GetCartByShipper: false,
        SentShipper: false,
        DeleteCartShipper: false,
    });

     //Dialog
     const [showDialog, setShowDialog] = React.useState(false)
     const [messageDialog, setMessageDialog] = React.useState('')

     //toast
     const {showToast} = useToast();

     //api service
     const functionCache = zustandMMKVStorage.getItem(ENUM_FUNCTION_NAME.DELIVERY_SHIPPING_FUNCTION);
     const apiFunction = useApiFunction(functionCache);
  
     // api call
     
     const APIGetMobileProduct = apiFunction.GetShipper(route.params.item.Code);
     const APIGetCartByShipper = apiFunction.GetCartByShipper(shipperOrder.Code);
     const APISentShipper = apiFunction.SentShipper(cartNo);
     const APIDeleteCartShipper = apiFunction.DeleteCartShipper(shipperOrder.Code);
     
     const token = zustandMMKVStorage.getItem('token');

     useEffect(() => {
        APIGetMobileProduct.fetchData();
    },[])

    useEffect(() => {
        if(shipperOrder && shipperOrder.Code > 0){
            APIGetCartByShipper.fetchData();
        }
    },[shipperOrder])

    useEffect(() => {
        if(Validator.hasValue(cartNo.Order)){
            APISentShipper.fetchData();
        }
    },[cartNo])

    useEffect(() => {
        if(APIGetMobileProduct.data){
            setShipper(shiperCache)
            setShipperOrder(APIGetMobileProduct.data)
        }
    },[APIGetMobileProduct.data])

// Cart by Shipper
    useEffect(() => {
        if(APIGetCartByShipper.data && !Validator.hasValue(APIGetCartByShipper.data.ObjectReturn)){
            setListCartNo(APIGetMobileProduct.data)
        }
        if(APIGetCartByShipper.data && Validator.hasValue(APIGetCartByShipper.data.ObjectReturn)){
            setListCartNo(APIGetCartByShipper.data.ObjectReturn)
        }

    },[APIGetCartByShipper.data])

    // Sent Shipper
    useEffect(() => {
        if(APISentShipper.data && !Validator.hasValue(APISentShipper.data.ObjectReturn)){
            setListCartNo(APISentShipper.data)
        }
        if(APISentShipper.data && Validator.hasValue(APISentShipper.data.ObjectReturn)){
            setListCartNo(APISentShipper.data.ObjectReturn)
        }

    },[APISentShipper.data])

    //delete
    useEffect(() => {
        if(APIDeleteCartShipper.data){
            showToast("Xóa đợt giao hàng thành công !", ENumToastType.SUCCESS)
        }

    },[APIDeleteCartShipper.data])

    //loading
    useEffect(() => {
        setLoadingStates(prev => ({
            ...prev,
            GetCartByShipper: APIGetCartByShipper.loading,
            SentShipper: APISentShipper.loading,
            DeleteCartShipper: APIDeleteCartShipper.loading,
        }));
    }, [APIGetCartByShipper.loading,APISentShipper.loading,APIDeleteCartShipper.loading]);

    //lỗi server
    useEffect(() => {
        if(APIGetCartByShipper.error){
            setShowDialog(true)
            setMessageDialog(`Đã xảy ra lỗi khi lấy danh sách đơn hàng CartByShipper: ${APIGetCartByShipper.error}`)
        }
        if(APISentShipper.error){
            setShowDialog(true)
            setMessageDialog(`Đã xảy ra lỗi khi lấy danh sách đơn hàng SentShipper: ${APISentShipper.error}`)
        }
        if(APIDeleteCartShipper.error){
            setShowDialog(true)
            setMessageDialog(`Đã xảy ra lỗi khi Xóa đợt giao hàng: ${APIDeleteCartShipper.error}`)
        }
    }, [APIGetCartByShipper.error,APISentShipper.error,APIDeleteCartShipper.error])

    
    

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


    const APIUpdateCartShipper = async (shipperOrder: MShipperOrder) => {
        try {
          const response = await fetch('http://172.16.10.86:75/eco/api/mob/UpdateCartShipper', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(
                shipperOrder
            ),
          });
          const jsonData = await response.json();
          console.log(jsonData)
        } catch (error) {
        //   setShowDialog(true)
        //   setMessageDialog(error)
        }
      }

    const handleGetCartNo = (value:string) => {
        if(Validator.hasValue(value)){
            setCartNo({...new MOrderShipSession, Order: value,ShipSession: shipperOrder.Code})
        }else{
            setCartNo(new MOrderShipSession())
        }
    }

    const handleDelete = (shipper: MShipperOrder) => {
        if(shipper.Code > 0){
            APIDeleteCartShipper.fetchData();
        }
    }

    const handleBack = () => {
        navigation.goBack()
    }

    const handleComplate = (ship: MShipperOrder) => {
        if(ship){
            console.log('first')
            APIUpdateCartShipper(ship)
        }
    }

    const handleCloseDialog = () => {
        setShowDialog(false); // Đóng modal
      };
    

    return (
        <View style={styles.container}>
            <CLoading loading={Object.values(loadingStates).some(loading => loading)} />
            <CDialog visible={showDialog} onClose={handleCloseDialog} title={'Lỗi Server'} message={messageDialog} />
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
                <CCustomInput label="Đơn hàng cần giao" showScanButton={true}
                onBlurValue={handleGetCartNo}
                value={cartNo.Order}
                />
            </View>

            {/* Danh sách đơn hàng cần giao */}
            <View style={styles.area}>
                <Text style={styles.title}>Danh sách đơn hàng cần giao</Text>
                <View style={styles.orderListArea}>
                    <CCustomList data={listCartNo} textField='CartNo'  type={100}/>
                </View>
            </View>

            {/* Các nút Action */}
            <View style={styles.btnArea}>
                <TouchableOpacity onPress={() => handleBack()} style={[styles.btnAction, styles.btnBack]}>
                    <Text numberOfLines={1} style={styles.textBtn}>QUAY VỀ</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.btnAction, styles.btnDelete, shipperOrder ? {opacity: 0.7, pointerEvents: 'none'} : {}]} onPress={() => handleDelete(shipperOrder)}>
                    <Text style={styles.textBtn}>XÓA ĐỢT GIAO HÀNG</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleComplate(shipperOrder)} style={[styles.btnAction, styles.btnNext, shipperOrder ? {opacity: 0.7, pointerEvents: 'none'} : {}]}>
                    <Text style={styles.textBtn}>HOÀN TẤT</Text>
                </TouchableOpacity>
            </View>
        </View>

    )
}

export default SrcDeliveryShippingDetail
